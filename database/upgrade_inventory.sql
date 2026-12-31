-- Rotaboard additive Inventory MVP upgrade
-- Prerequisite: the 17-table feature/task-operations schema is already installed.
-- Applies only the Inventory MVP objects; it does not rerun the fresh-install schema.
-- Review and back up the target project before using on any live workspace.
begin;

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  sku text not null check (char_length(trim(sku)) between 1 and 50),
  name text not null check (char_length(trim(name)) between 2 and 140),
  category text,
  unit text not null default 'unit' check (char_length(trim(unit)) between 1 and 24),
  low_stock_threshold numeric(14,3) not null default 0 check (low_stock_threshold >= 0),
  is_active boolean not null default true,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, id)
);
create unique index if not exists inventory_items_workspace_sku_uidx
  on public.inventory_items(workspace_id, lower(sku));
create index if not exists inventory_items_workspace_active_idx
  on public.inventory_items(workspace_id, is_active, name);

-- Stock is an append-only ledger. On-hand values are SUM(quantity_delta), never
-- stored as mutable counters. A transfer is represented by two linked rows.
create table if not exists public.inventory_stock_movements (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  item_id uuid not null references public.inventory_items(id) on delete restrict,
  branch_id uuid not null references public.branches(id) on delete restrict,
  movement_type text not null check (movement_type in ('opening','receive','adjustment','transfer_in','transfer_out')),
  quantity_delta numeric(14,3) not null check (quantity_delta <> 0),
  reason text not null check (char_length(trim(reason)) between 3 and 300),
  transfer_group_id uuid,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  check (
    (movement_type in ('opening','receive','transfer_in') and quantity_delta > 0)
    or (movement_type = 'transfer_out' and quantity_delta < 0)
    or (movement_type = 'adjustment' and quantity_delta <> 0)
  ),
  check (
    (movement_type in ('transfer_in','transfer_out') and transfer_group_id is not null)
    or (movement_type not in ('transfer_in','transfer_out') and transfer_group_id is null)
  )
);
create index if not exists inventory_movements_workspace_item_branch_idx
  on public.inventory_stock_movements(workspace_id, item_id, branch_id, created_at desc);
create index if not exists inventory_stock_movements_item_id_idx
  on public.inventory_stock_movements(item_id);
create index if not exists inventory_stock_movements_branch_id_idx
  on public.inventory_stock_movements(branch_id, created_at desc);
create index if not exists inventory_stock_movements_created_by_idx
  on public.inventory_stock_movements(created_by);

-- RLS-respecting lifetime balances; movement feed pagination never affects totals.
create or replace view public.inventory_stock_balances
with (security_invoker = true)
as
select workspace_id,item_id,branch_id,
       sum(quantity_delta)::numeric(14,3) as on_hand_quantity
from public.inventory_stock_movements
group by workspace_id,item_id,branch_id;




create index if not exists inventory_items_created_by_idx on public.inventory_items(created_by);


drop trigger if exists set_updated_at on public.inventory_items;
create trigger set_updated_at before update on public.inventory_items
  for each row execute function public.set_updated_at();


create or replace function public.guard_inventory_item_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_workspace_manager(new.workspace_id) then
    raise exception 'Manager permission required for inventory items';
  end if;
  new.sku := pg_catalog.upper(pg_catalog.btrim(coalesce(new.sku,'')));
  new.name := pg_catalog.btrim(coalesce(new.name,''));
  new.unit := pg_catalog.btrim(coalesce(new.unit,''));
  if new.sku = '' or pg_catalog.char_length(new.sku) > 50 then
    raise exception 'SKU must contain 1 to 50 characters';
  end if;
  if pg_catalog.char_length(new.name) not between 2 and 140 then
    raise exception 'Item name must contain 2 to 140 characters';
  end if;
  if new.unit = '' or pg_catalog.char_length(new.unit) > 24 then
    raise exception 'Unit must contain 1 to 24 characters';
  end if;
  if new.low_stock_threshold is null or new.low_stock_threshold < 0 then
    raise exception 'Low-stock threshold must be zero or greater';
  end if;
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
  elsif new.workspace_id is distinct from old.workspace_id
     or new.created_by is distinct from old.created_by then
    raise exception 'Inventory items cannot be moved between workspaces or change creator';
  end if;
  return new;
end;
$$;
drop trigger if exists inventory_items_guard_mutation on public.inventory_items;
create trigger inventory_items_guard_mutation
  before insert or update on public.inventory_items
  for each row execute function public.guard_inventory_item_mutation();

create or replace function public.guard_inventory_movement_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null or not private.is_workspace_manager(new.workspace_id) then
    raise exception 'Manager permission required for stock movements';
  end if;
  if new.created_by is distinct from auth.uid() then
    raise exception 'Stock movement actor must match the signed-in user';
  end if;
  if pg_catalog.btrim(coalesce(new.reason,'')) = ''
     or pg_catalog.char_length(pg_catalog.btrim(new.reason)) > 300 then
    raise exception 'A reason of 1 to 300 characters is required';
  end if;
  if not exists (
    select 1 from public.inventory_items i
    where i.id=new.item_id and i.workspace_id=new.workspace_id
  ) then raise exception 'Inventory item does not belong to this workspace'; end if;
  if not exists (
    select 1 from public.branches b
    where b.id=new.branch_id and b.workspace_id=new.workspace_id and b.is_active
  ) then raise exception 'Stock location must be an active branch in this workspace'; end if;
  if new.movement_type in ('opening','receive','transfer_in') and new.quantity_delta <= 0 then
    raise exception 'Opening, receiving and transfer-in quantities must be positive';
  end if;
  if new.movement_type = 'transfer_out' and new.quantity_delta >= 0 then
    raise exception 'Transfer-out quantity must be negative';
  end if;
  if new.movement_type = 'adjustment' and new.quantity_delta = 0 then
    raise exception 'Adjustment quantity cannot be zero';
  end if;
  if (new.movement_type in ('transfer_in','transfer_out')) <> (new.transfer_group_id is not null) then
    raise exception 'Transfer movements require a transfer group';
  end if;
  return new;
end;
$$;
drop trigger if exists inventory_movements_guard_insert on public.inventory_stock_movements;
create trigger inventory_movements_guard_insert
  before insert on public.inventory_stock_movements
  for each row execute function public.guard_inventory_movement_insert();



create or replace function public.write_workspace_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row jsonb;
  v_workspace_id uuid;
  v_entity_id text;
  v_actor_label text;
  v_details jsonb;
begin
  if tg_op = 'DELETE' then v_row := pg_catalog.to_jsonb(old);
  else v_row := pg_catalog.to_jsonb(new);
  end if;

  v_workspace_id := nullif(v_row ->> 'workspace_id', '')::uuid;
  v_entity_id := coalesce(v_row ->> 'id', v_row ->> 'user_id');
  select coalesce(nullif(p.full_name, ''), 'Workspace member') into v_actor_label
  from public.profiles p where p.id = auth.uid();

  v_details := pg_catalog.jsonb_build_object('operation', tg_op);
  if tg_table_name = 'shifts' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'work_date', v_row ->> 'work_date', 'status', v_row ->> 'status',
      'assigned_user_id', v_row ->> 'assigned_user_id'
    );
  elsif tg_table_name = 'attendance_records' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'work_date', v_row ->> 'work_date', 'clock_in', v_row ->> 'clock_in',
      'clock_out', v_row ->> 'clock_out'
    );
  elsif tg_table_name = 'leave_requests' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'start_date', v_row ->> 'start_date', 'end_date', v_row ->> 'end_date',
      'status', v_row ->> 'status'
    );
  elsif tg_table_name = 'workspace_members' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'role', v_row ->> 'role', 'status', v_row ->> 'status',
      'job_title', v_row ->> 'job_title'
    );
  elsif tg_table_name = 'member_pay_rates' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'hourly_rate', v_row ->> 'hourly_rate', 'currency_code', v_row ->> 'currency_code'
    );
  elsif tg_table_name = 'branches' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'branch_name', v_row ->> 'name', 'is_active', v_row ->> 'is_active'
    );

  elsif tg_table_name = 'inventory_items' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'sku', v_row ->> 'sku', 'name', v_row ->> 'name',
      'is_active', v_row ->> 'is_active', 'unit', v_row ->> 'unit'
    );
  elsif tg_table_name = 'inventory_stock_movements' then
    v_details := v_details || pg_catalog.jsonb_build_object(
      'item_id', v_row ->> 'item_id', 'branch_id', v_row ->> 'branch_id',
      'movement_type', v_row ->> 'movement_type',
      'quantity_delta', v_row ->> 'quantity_delta',
      'transfer_group_id', v_row ->> 'transfer_group_id'
    );
  end if;

  if v_workspace_id is not null then
    insert into public.audit_logs(
      workspace_id, actor_id, actor_label, action, entity_type, entity_id, details
    ) values (
      v_workspace_id, auth.uid(), coalesce(v_actor_label, 'System'),
      lower(tg_op) || '_' || tg_table_name, tg_table_name, v_entity_id, v_details
    );
  end if;

  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$$;



drop trigger if exists audit_inventory_items_changes on public.inventory_items;
create trigger audit_inventory_items_changes after insert or update on public.inventory_items
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_inventory_movements_changes on public.inventory_stock_movements;
create trigger audit_inventory_movements_changes after insert on public.inventory_stock_movements
  for each row execute function public.write_workspace_audit_log();


alter table public.inventory_items enable row level security;
alter table public.inventory_stock_movements enable row level security;

-- Inventory: active workspace members can view catalog and stock history.
-- Only managers can create/edit catalog rows or append stock movements.
drop policy if exists inventory_items_read_members on public.inventory_items;
create policy inventory_items_read_members on public.inventory_items
  for select to authenticated using (private.is_workspace_member(workspace_id));
drop policy if exists inventory_items_insert_managers on public.inventory_items;
create policy inventory_items_insert_managers on public.inventory_items
  for insert to authenticated with check (
    private.is_workspace_manager(workspace_id) and created_by = (select auth.uid())
  );
drop policy if exists inventory_items_update_managers on public.inventory_items;
create policy inventory_items_update_managers on public.inventory_items
  for update to authenticated using (private.is_workspace_manager(workspace_id))
  with check (private.is_workspace_manager(workspace_id) and created_by = (select auth.uid()));
drop policy if exists inventory_movements_read_members on public.inventory_stock_movements;
create policy inventory_movements_read_members on public.inventory_stock_movements
  for select to authenticated using (private.is_workspace_member(workspace_id));
drop policy if exists inventory_movements_insert_managers on public.inventory_stock_movements;
create policy inventory_movements_insert_managers on public.inventory_stock_movements
  for insert to authenticated with check (
    private.is_workspace_manager(workspace_id) and created_by = (select auth.uid())
  );



create or replace function public.record_inventory_movement(
  p_workspace_id uuid,
  p_item_id uuid,
  p_branch_id uuid,
  p_movement_type text,
  p_quantity numeric,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_on_hand numeric(14,3);
  v_movement_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign-in required'; end if;
  if not private.is_workspace_manager(p_workspace_id) then raise exception 'Manager permission required'; end if;
  if p_movement_type not in ('opening','receive','adjustment') then
    raise exception 'Use the transfer workflow for branch transfers';
  end if;
  if p_quantity is null or p_quantity = 0 then raise exception 'Quantity cannot be zero'; end if;
  if p_movement_type in ('opening','receive') and p_quantity <= 0 then
    raise exception 'Opening and received quantities must be positive';
  end if;
  if pg_catalog.char_length(pg_catalog.btrim(coalesce(p_reason,''))) not between 3 and 300 then
    raise exception 'Enter a reason between 3 and 300 characters';
  end if;
  if not exists (select 1 from public.inventory_items i where i.id=p_item_id
    and i.workspace_id=p_workspace_id and i.is_active) then
    raise exception 'Choose an active inventory item in this workspace';
  end if;
  if not exists (select 1 from public.branches b where b.id=p_branch_id
    and b.workspace_id=p_workspace_id and b.is_active) then
    raise exception 'Choose an active branch in this workspace';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_workspace_id::text || ':' || p_item_id::text || ':' || p_branch_id::text, 0)
  );
  select coalesce(pg_catalog.sum(m.quantity_delta),0) into v_on_hand
  from public.inventory_stock_movements m
  where m.workspace_id=p_workspace_id and m.item_id=p_item_id and m.branch_id=p_branch_id;
  if p_movement_type='opening' and exists (
    select 1 from public.inventory_stock_movements m
    where m.workspace_id=p_workspace_id and m.item_id=p_item_id
      and m.branch_id=p_branch_id and m.movement_type='opening'
  ) then raise exception 'An opening balance has already been recorded for this item and branch'; end if;
  if v_on_hand + p_quantity < 0 then raise exception 'Adjustment would make stock negative'; end if;

  insert into public.inventory_stock_movements(
    workspace_id,item_id,branch_id,movement_type,quantity_delta,reason
  ) values (
    p_workspace_id,p_item_id,p_branch_id,p_movement_type,p_quantity,pg_catalog.btrim(p_reason)
  ) returning id into v_movement_id;
  return v_movement_id;
end;
$$;

create or replace function public.transfer_inventory_stock(
  p_workspace_id uuid,
  p_item_id uuid,
  p_from_branch_id uuid,
  p_to_branch_id uuid,
  p_quantity numeric,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_on_hand numeric(14,3);
  v_transfer_id uuid := pg_catalog.gen_random_uuid();
begin
  if auth.uid() is null then raise exception 'Sign-in required'; end if;
  if not private.is_workspace_manager(p_workspace_id) then raise exception 'Manager permission required'; end if;
  if p_from_branch_id is null or p_to_branch_id is null or p_from_branch_id=p_to_branch_id then
    raise exception 'Choose two different branches';
  end if;
  if p_quantity is null or p_quantity <= 0 then raise exception 'Transfer quantity must be positive'; end if;
  if pg_catalog.char_length(pg_catalog.btrim(coalesce(p_reason,''))) not between 3 and 300 then
    raise exception 'Enter a reason between 3 and 300 characters';
  end if;
  if not exists (select 1 from public.inventory_items i
    where i.id=p_item_id and i.workspace_id=p_workspace_id and i.is_active) then
    raise exception 'Choose an active inventory item in this workspace';
  end if;
  if not exists (select 1 from public.branches b
    where b.id=p_from_branch_id and b.workspace_id=p_workspace_id and b.is_active)
    or not exists (select 1 from public.branches b
      where b.id=p_to_branch_id and b.workspace_id=p_workspace_id and b.is_active) then
    raise exception 'Both locations must be active branches in this workspace';
  end if;

  -- Deterministic lock ordering prevents deadlocks when opposite transfers overlap.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    p_workspace_id::text || ':' || p_item_id::text || ':' ||
    least(p_from_branch_id::text,p_to_branch_id::text), 0
  ));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    p_workspace_id::text || ':' || p_item_id::text || ':' ||
    greatest(p_from_branch_id::text,p_to_branch_id::text), 0
  ));
  select coalesce(pg_catalog.sum(m.quantity_delta),0) into v_on_hand
  from public.inventory_stock_movements m
  where m.workspace_id=p_workspace_id and m.item_id=p_item_id and m.branch_id=p_from_branch_id;
  if v_on_hand < p_quantity then raise exception 'Insufficient stock at the source location'; end if;

  insert into public.inventory_stock_movements(
    workspace_id,item_id,branch_id,movement_type,quantity_delta,reason,transfer_group_id
  ) values
    (p_workspace_id,p_item_id,p_from_branch_id,'transfer_out',-p_quantity,pg_catalog.btrim(p_reason),v_transfer_id),
    (p_workspace_id,p_item_id,p_to_branch_id,'transfer_in',p_quantity,pg_catalog.btrim(p_reason),v_transfer_id);
  return v_transfer_id;
end;
$$;



grant select on public.inventory_items to authenticated;
revoke insert on public.inventory_items from authenticated;
grant insert (workspace_id, sku, name, category, unit, low_stock_threshold) on public.inventory_items to authenticated;
revoke update on public.inventory_items from authenticated;
grant update (sku, name, category, unit, low_stock_threshold, is_active) on public.inventory_items to authenticated;
grant select on public.inventory_stock_movements to authenticated;
grant select on public.inventory_stock_balances to authenticated;
revoke insert, update, delete on public.inventory_stock_movements from authenticated;



revoke all on function public.guard_inventory_item_mutation() from public, anon, authenticated;
revoke all on function public.guard_inventory_movement_insert() from public, anon, authenticated;


revoke all on function public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text) from public, anon;
revoke all on function public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text) from public, anon;
grant execute on function public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text) to authenticated;
grant execute on function public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text) to authenticated;


do $$
begin
  alter publication supabase_realtime add table public.inventory_items;
exception when duplicate_object then null;
when undefined_object then
  raise notice 'supabase_realtime publication is not available; enable it later';
end;
$$;
do $$
begin
  alter publication supabase_realtime add table public.inventory_stock_movements;
exception when duplicate_object then null;
when undefined_object then
  raise notice 'supabase_realtime publication is not available; enable it later';
end;
$$;


commit;
