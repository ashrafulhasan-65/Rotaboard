-- =============================================================================
-- ROTABOARD — FRESH-PROJECT DATABASE SCHEMA
-- Fresh Supabase project setup: Auth-linked profiles, workspace tenancy,
-- secure invitations, scheduling, attendance, leave, RLS, avatar storage,
-- audit history and Realtime publication.
--
-- IMPORTANT
-- 1) Run this entire file ONCE in a NEW Rotaboard Supabase project.
-- 2) Do not run it on a project containing important data without a migration review.
-- 3) The frontend must use only the Supabase publishable/anon key.
-- 4) NEVER put the admin secret key in browser code.
-- 5) Pair this database foundation with the included frontend and buyer-owned
--    Supabase Auth URL configuration; SQL alone does not configure Auth email delivery.
-- =============================================================================

begin;

-- Supabase normally has the extensions schema already. Ensure pgcrypto is
-- available there for cryptographically random invitation tokens and SHA-256.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- Authorization helpers live outside Supabase's Data API exposed schemas.
create schema if not exists private;

-- -----------------------------------------------------------------------------
-- 1. CORE TABLES
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  avatar_path text,
  phone text,
  timezone text not null default 'Asia/Dhaka',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 100),
  timezone text not null default 'Asia/Dhaka',
  currency_code char(3) not null default 'BDT',
  industry text not null default 'Hospitality',
  week_starts text not null default 'Monday' check (week_starts in ('Monday','Sunday')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','manager','staff')),
  job_title text not null default 'Staff',
  status text not null default 'active' check (status in ('active','suspended')),
  joined_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index if not exists workspace_members_user_idx
  on public.workspace_members(user_id, status);

create table if not exists public.workspace_invites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  invited_email text not null,
  invited_role text not null check (invited_role in ('manager','staff')),
  job_title text not null default 'Staff',
  token_hash text not null unique,
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check (expires_at > created_at)
);
create unique index if not exists workspace_invites_pending_email_idx
  on public.workspace_invites (workspace_id, lower(invited_email))
  where accepted_at is null and revoked_at is null;

create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 100),
  address text,
  is_active boolean not null default true,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, name)
);
create index if not exists branches_workspace_active_idx
  on public.branches(workspace_id, is_active);

create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  assigned_user_id uuid references auth.users(id) on delete set null,
  role_title text not null,
  work_date date not null,
  starts_at time not null,
  ends_at time not null,
  location text,
  notes text,
  status text not null default 'draft' check (status in ('draft','published','cancelled')),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists shifts_workspace_date_idx
  on public.shifts(workspace_id, work_date);
create index if not exists shifts_assigned_date_idx
  on public.shifts(assigned_user_id, work_date);

create table if not exists public.shift_requests (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  shift_id uuid not null references public.shifts(id) on delete cascade,
  request_type text not null check (request_type in ('cover','exchange')),
  requested_shift_id uuid references public.shifts(id) on delete set null,
  requester_id uuid not null default auth.uid() references auth.users(id),
  claimant_id uuid references auth.users(id),
  status text not null default 'open'
    check (status in ('open','claimed','approved','declined','cancelled')),
  note text,
  decision_note text,
  decided_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((request_type = 'cover' and requested_shift_id is null)
      or (request_type = 'exchange' and requested_shift_id is not null))
);
create index if not exists shift_requests_workspace_status_idx
  on public.shift_requests(workspace_id, status, created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_created_idx
  on public.notifications(user_id, created_at desc);

create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  preference text not null check (preference in ('available','limited','unavailable')),
  note text,
  updated_at timestamptz not null default now(),
  unique (workspace_id, user_id, weekday),
  foreign key (workspace_id, user_id)
    references public.workspace_members(workspace_id, user_id) on delete cascade
);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  shift_id uuid references public.shifts(id) on delete set null,
  branch_id uuid references public.branches(id) on delete set null,
  work_date date not null,
  clock_in timestamptz not null default now(),
  clock_out timestamptz,
  break_minutes integer not null default 0 check (break_minutes between 0 and 1440),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (clock_out is null or clock_out > clock_in),
  foreign key (workspace_id, user_id)
    references public.workspace_members(workspace_id, user_id) on delete cascade
);
create unique index if not exists attendance_one_open_session_idx
  on public.attendance_records(workspace_id, user_id) where clock_out is null;
create index if not exists attendance_workspace_date_idx
  on public.attendance_records(workspace_id, work_date desc);
create index if not exists attendance_user_date_idx
  on public.attendance_records(user_id, work_date desc);

create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  leave_type text not null default 'Personal leave'
    check (leave_type in ('Annual leave','Sick leave','Personal leave','Unpaid leave')),
  start_date date not null,
  end_date date not null,
  reason text,
  status text not null default 'pending'
    check (status in ('pending','approved','declined','cancelled')),
  decided_by uuid references auth.users(id) on delete set null,
  decision_note text,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date),
  foreign key (workspace_id, user_id)
    references public.workspace_members(workspace_id, user_id) on delete cascade
);
create index if not exists leave_requests_workspace_status_idx
  on public.leave_requests(workspace_id, status, start_date);
create index if not exists leave_requests_workspace_user_idx
  on public.leave_requests(workspace_id, user_id);

create table if not exists public.weekly_schedule_publications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  week_start date not null,
  published_by uuid not null references auth.users(id),
  published_at timestamptz not null default now(),
  published_shift_count integer not null default 0 check (published_shift_count >= 0),
  unique (workspace_id, week_start)
);

create table if not exists public.member_pay_rates (
  workspace_id uuid not null,
  user_id uuid not null,
  hourly_rate numeric(10,2) check (hourly_rate is null or hourly_rate >= 0),
  currency_code char(3) not null default 'BDT',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, user_id),
  foreign key (workspace_id, user_id)
    references public.workspace_members(workspace_id, user_id) on delete cascade
);

create table if not exists public.notification_preferences (
  workspace_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  schedule_updates boolean not null default true,
  request_updates boolean not null default true,
  shift_reminders boolean not null default true,
  weekly_summary boolean not null default false,
  email_enabled boolean not null default true,
  push_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, user_id),
  foreign key (workspace_id, user_id)
    references public.workspace_members(workspace_id, user_id) on delete cascade
);

-- Connection metadata only. OAuth/provider tokens must live in a trusted server-side
-- secret store (e.g. Supabase Vault/Edge Function secrets), never in this table.
create table if not exists public.integration_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null check (provider in ('google_calendar','microsoft_calendar','slack','email','web_push')),
  external_account_label text,
  is_connected boolean not null default false,
  connected_by uuid references auth.users(id) on delete set null,
  connected_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, provider)
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  actor_label text not null default 'System',
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_workspace_time_idx
  on public.audit_logs(workspace_id, created_at desc);


create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 160),
  description text,
  assigned_to uuid references auth.users(id) on delete set null,
  branch_id uuid references public.branches(id) on delete set null,
  due_at timestamptz,
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  status text not null default 'todo' check (status in ('todo','in_progress','blocked','done')),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tasks_workspace_status_due_idx on public.tasks(workspace_id, status, due_at);
create index if not exists tasks_assigned_to_workspace_idx on public.tasks(assigned_to, workspace_id);
create index if not exists tasks_branch_id_idx on public.tasks(branch_id);
create index if not exists tasks_created_by_idx on public.tasks(created_by);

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

-- Workspace-scoped, RLS-respecting aggregate. The browser must never infer
-- lifetime balances from a truncated recent-movement feed.
create or replace view public.inventory_stock_balances
with (security_invoker = true)
as
select workspace_id,item_id,branch_id,
       sum(quantity_delta)::numeric(14,3) as on_hand_quantity
from public.inventory_stock_movements
group by workspace_id,item_id,branch_id;

-- Foreign-key indexes: improve joins and parent-row delete/update checks.
create index if not exists attendance_records_branch_id_idx on public.attendance_records(branch_id);
create index if not exists attendance_records_shift_id_idx on public.attendance_records(shift_id);
create index if not exists audit_logs_actor_id_idx on public.audit_logs(actor_id);
create index if not exists availability_user_id_idx on public.availability(user_id);
create index if not exists branches_created_by_idx on public.branches(created_by);
create index if not exists integration_connections_connected_by_idx on public.integration_connections(connected_by);
create index if not exists leave_requests_decided_by_idx on public.leave_requests(decided_by);
create index if not exists leave_requests_user_id_idx on public.leave_requests(user_id);
create index if not exists member_pay_rates_updated_by_idx on public.member_pay_rates(updated_by);
create index if not exists member_pay_rates_user_id_idx on public.member_pay_rates(user_id);
create index if not exists notification_preferences_user_id_idx on public.notification_preferences(user_id);
create index if not exists notifications_workspace_id_idx on public.notifications(workspace_id);
create index if not exists inventory_items_created_by_idx on public.inventory_items(created_by);
create index if not exists shift_requests_claimant_id_idx on public.shift_requests(claimant_id);
create index if not exists shift_requests_decided_by_idx on public.shift_requests(decided_by);
create index if not exists shift_requests_requested_shift_id_idx on public.shift_requests(requested_shift_id);
create index if not exists shift_requests_requester_id_idx on public.shift_requests(requester_id);
create index if not exists shift_requests_shift_id_idx on public.shift_requests(shift_id);
create index if not exists shifts_branch_id_idx on public.shifts(branch_id);
create index if not exists shifts_created_by_idx on public.shifts(created_by);
create index if not exists weekly_schedule_publications_published_by_idx on public.weekly_schedule_publications(published_by);
create index if not exists workspace_invites_created_by_idx on public.workspace_invites(created_by);
create index if not exists workspaces_created_by_idx on public.workspaces(created_by);

-- -----------------------------------------------------------------------------
-- 2. SHARED HELPERS AND AUTH PROFILE TRIGGER
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;
create or replace function public.guard_task_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not private.is_workspace_manager(new.workspace_id) then
      raise exception 'Manager permission required to create tasks';
    end if;
    if new.created_by is distinct from auth.uid() then
      raise exception 'Task creator must match the signed-in user';
    end if;
  else
    if new.workspace_id is distinct from old.workspace_id then
      raise exception 'Tasks cannot be moved between workspaces';
    end if;
    if not private.is_workspace_manager(old.workspace_id) then
      if old.assigned_to is distinct from auth.uid() then
        raise exception 'You can update only tasks assigned to you';
      end if;
      if new.title is distinct from old.title
        or new.description is distinct from old.description
        or new.assigned_to is distinct from old.assigned_to
        or new.branch_id is distinct from old.branch_id
        or new.due_at is distinct from old.due_at
        or new.priority is distinct from old.priority
        or new.created_by is distinct from old.created_by then
        raise exception 'Staff can update only task status';
      end if;
    end if;
  end if;

  if new.assigned_to is not null and not exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id=new.workspace_id and wm.user_id=new.assigned_to and wm.status='active'
  ) then raise exception 'Assignee must be an active workspace member'; end if;
  if new.branch_id is not null and not exists (
    select 1 from public.branches b
    where b.id=new.branch_id and b.workspace_id=new.workspace_id and b.is_active
  ) then raise exception 'Choose an active location in this workspace'; end if;
  return new;
end;
$$;

drop trigger if exists tasks_guard_mutation on public.tasks;
create trigger tasks_guard_mutation before insert or update on public.tasks
  for each row execute function public.guard_task_mutation();
drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();



create or replace function private.is_workspace_member(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
      and wm.status = 'active'
  );
$$;

create or replace function private.is_workspace_manager(p_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = p_workspace_id
      and wm.user_id = auth.uid()
      and wm.status = 'active'
      and wm.role in ('owner','manager')
  );
$$;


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

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_rotaboard on auth.users;
create trigger on_auth_user_created_rotaboard
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create or replace function public.guard_profile_avatar_path()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.avatar_path is not null and (
    auth.uid() is null
    or pg_catalog.split_part(new.avatar_path, '/', 1) <> auth.uid()::text
    or pg_catalog.array_length(pg_catalog.string_to_array(new.avatar_path, '/'), 1) <> 2
  ) then
    raise exception 'Avatar path must be inside your own user-id folder';
  end if;
  return new;
end;
$$;
drop trigger if exists profile_avatar_path_guard on public.profiles;
create trigger profile_avatar_path_guard
  before insert or update of avatar_path on public.profiles
  for each row execute function public.guard_profile_avatar_path();

-- Create a default branch for every new café workspace.
create or replace function public.create_default_workspace_branch()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.branches(workspace_id, name, created_by)
  values (new.id, new.name, new.created_by)
  on conflict (workspace_id, name) do nothing;
  return new;
end;
$$;
drop trigger if exists workspaces_create_default_branch on public.workspaces;
create trigger workspaces_create_default_branch
  after insert on public.workspaces
  for each row execute function public.create_default_workspace_branch();

create or replace function private.set_member_pay_rate_actor()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign-in is required to change member pay rates';
  end if;
  new.updated_by := auth.uid();
  return new;
end;
$$;
drop trigger if exists member_pay_rates_set_actor on public.member_pay_rates;
create trigger member_pay_rates_set_actor
  before insert or update on public.member_pay_rates
  for each row execute function private.set_member_pay_rate_actor();

-- Attach updated_at triggers to mutable tables.
do $$
declare
  v_table text;
begin
  foreach v_table in array array[
    'profiles','workspaces','branches','shifts','shift_requests','availability',
    'attendance_records','leave_requests','member_pay_rates',
    'notification_preferences','integration_connections','inventory_items'
  ] loop
    execute format('drop trigger if exists set_updated_at on public.%I', v_table);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      v_table
    );
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. WORKSPACE, INVITATION AND MEMBERSHIP RPCs
-- -----------------------------------------------------------------------------

create or replace function public.create_workspace(
  p_name text,
  p_timezone text default 'Asia/Dhaka',
  p_currency_code text default 'BDT'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_workspace_id uuid;
  v_name text := pg_catalog.btrim(coalesce(p_name, ''));
  v_currency text := upper(pg_catalog.btrim(coalesce(p_currency_code, 'BDT')));
begin
  if auth.uid() is null then raise exception 'Sign in is required'; end if;
  if pg_catalog.char_length(v_name) < 2 or pg_catalog.char_length(v_name) > 100 then
    raise exception 'Workspace name must be 2-100 characters';
  end if;
  if v_currency !~ '^[A-Z]{3}$' then raise exception 'Currency must be a 3-letter code'; end if;

  insert into public.workspaces(name, timezone, currency_code, created_by)
  values (
    v_name,
    coalesce(nullif(pg_catalog.btrim(p_timezone), ''), 'Asia/Dhaka'),
    v_currency,
    auth.uid()
  )
  returning id into v_workspace_id;

  insert into public.workspace_members(workspace_id, user_id, role, job_title)
  values (v_workspace_id, auth.uid(), 'owner', 'Workspace owner');

  return v_workspace_id;
end;
$$;

create or replace function public.create_workspace_invite(
  p_workspace_id uuid,
  p_email text,
  p_role text default 'staff',
  p_job_title text default 'Staff'
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
  v_hash text;
  v_email text := lower(pg_catalog.btrim(coalesce(p_email, '')));
begin
  if auth.uid() is null or not private.is_workspace_manager(p_workspace_id) then
    raise exception 'Active workspace manager permission is required';
  end if;
  if v_email !~* '^[A-Z0-9.!#$%&''*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$' then
    raise exception 'A valid email address is required';
  end if;
  if p_role not in ('manager','staff') then raise exception 'Invalid invitation role'; end if;
  if p_role = 'manager' and not exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = p_workspace_id and wm.user_id = auth.uid()
      and wm.role = 'owner' and wm.status = 'active'
  ) then
    raise exception 'Only the workspace owner can invite a manager';
  end if;
  if exists (
    select 1 from auth.users u
    join public.workspace_members wm on wm.user_id = u.id
    where wm.workspace_id = p_workspace_id and wm.status = 'active'
      and lower(u.email) = v_email
  ) then
    raise exception 'This person is already an active workspace member';
  end if;

  -- Revoke any earlier pending invite for this email before replacing it.
  update public.workspace_invites
  set revoked_at = pg_catalog.now()
  where workspace_id = p_workspace_id
    and lower(invited_email) = v_email
    and accepted_at is null and revoked_at is null;

  -- 192-bit random token; only its SHA-256 digest is stored in the database.
  v_code := 'ROTA-' || upper(encode(extensions.gen_random_bytes(24), 'hex'));
  v_hash := encode(extensions.digest(v_code, 'sha256'), 'hex');

  insert into public.workspace_invites(
    workspace_id, invited_email, invited_role, job_title,
    token_hash, expires_at, created_by
  ) values (
    p_workspace_id, v_email, p_role,
    coalesce(nullif(pg_catalog.btrim(p_job_title), ''), 'Staff'),
    v_hash, pg_catalog.now() + interval '7 days', auth.uid()
  );

  -- The caller must deliver this one-time code through a trusted channel.
  return v_code;
end;
$$;

create or replace function public.accept_workspace_invite(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.workspace_invites%rowtype;
  v_email text;
  v_hash text;
begin
  if auth.uid() is null then raise exception 'Sign in before accepting an invitation'; end if;
  if pg_catalog.btrim(coalesce(p_code, '')) = '' then raise exception 'Invitation code is required'; end if;

  select lower(u.email) into v_email
  from auth.users u
  where u.id = auth.uid() and u.email_confirmed_at is not null;
  if v_email is null then raise exception 'Verify your email address before joining a workspace'; end if;

  v_hash := encode(extensions.digest(upper(pg_catalog.btrim(p_code)), 'sha256'), 'hex');
  select * into v_invite
  from public.workspace_invites
  where token_hash = v_hash
    and accepted_at is null
    and revoked_at is null
    and expires_at > pg_catalog.now()
  for update;

  if not found then raise exception 'Invitation is invalid, expired or already used'; end if;
  if lower(v_invite.invited_email) <> v_email then
    raise exception 'Sign in with the verified email address that received this invitation';
  end if;

  insert into public.workspace_members(workspace_id, user_id, role, job_title, status)
  values (v_invite.workspace_id, auth.uid(), v_invite.invited_role, v_invite.job_title, 'active')
  on conflict (workspace_id, user_id) do update
    set job_title = excluded.job_title,
        status = 'active';
  -- An existing manager/owner role is deliberately never downgraded by an invite.

  update public.workspace_invites
  set accepted_at = pg_catalog.now()
  where id = v_invite.id;

  return v_invite.workspace_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. SERVER-SIDE VALIDATION FOR SHIFTS AND MEMBER ADMINISTRATION
-- -----------------------------------------------------------------------------

create or replace function public.guard_shift_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_weekday smallint;
begin
  if new.branch_id is not null and not exists (
    select 1 from public.branches b
    where b.id = new.branch_id and b.workspace_id = new.workspace_id and b.is_active
  ) then
    raise exception 'Selected branch is not active in this workspace';
  end if;

  if new.assigned_user_id is null or new.status = 'cancelled' then
    return new;
  end if;

  -- Serialize assignment checks for the same employee/day to prevent races.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      new.workspace_id::text || ':' || new.assigned_user_id::text || ':' || new.work_date::text,
      0
    )
  );

  if not exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = new.workspace_id
      and wm.user_id = new.assigned_user_id
      and wm.status = 'active'
  ) then
    raise exception 'Assigned employee is not an active workspace member';
  end if;

  if exists (
    select 1 from public.shifts s
    where s.workspace_id = new.workspace_id
      and s.assigned_user_id = new.assigned_user_id
      and s.work_date = new.work_date
      and s.id <> new.id
      and s.status <> 'cancelled'
      and s.starts_at < new.ends_at
      and new.starts_at < s.ends_at
  ) then
    raise exception 'Shift conflict: employee already has an overlapping shift';
  end if;

  v_weekday := extract(isodow from new.work_date)::smallint - 1;
  if exists (
    select 1 from public.availability a
    where a.workspace_id = new.workspace_id
      and a.user_id = new.assigned_user_id
      and a.weekday = v_weekday
      and a.preference = 'unavailable'
  ) then
    raise exception 'Employee is marked unavailable for this weekday';
  end if;

  if exists (
    select 1 from public.leave_requests lr
    where lr.workspace_id = new.workspace_id
      and lr.user_id = new.assigned_user_id
      and lr.status = 'approved'
      and new.work_date between lr.start_date and lr.end_date
  ) then
    raise exception 'Employee has approved leave on this date';
  end if;

  return new;
end;
$$;
drop trigger if exists shifts_guard_assignment on public.shifts;
create trigger shifts_guard_assignment
  before insert or update of workspace_id, branch_id, assigned_user_id, work_date,
    starts_at, ends_at, status
  on public.shifts
  for each row execute function public.guard_shift_assignment();

create or replace function public.guard_workspace_member_admin_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_owner boolean;
begin
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = old.workspace_id
      and wm.user_id = auth.uid()
      and wm.role = 'owner'
      and wm.status = 'active'
  ) into v_is_owner;

  if tg_op = 'DELETE' then
    if old.role = 'owner' then raise exception 'Workspace owner cannot be removed directly'; end if;
    if old.role = 'manager' and not v_is_owner then
      raise exception 'Only the owner can remove a manager';
    end if;
    return old;
  end if;

  if new.workspace_id is distinct from old.workspace_id
     or new.user_id is distinct from old.user_id then
    raise exception 'Workspace and user identifiers cannot be changed';
  end if;
  if old.role = 'owner' or new.role = 'owner' then
    raise exception 'Owner role changes require a dedicated ownership-transfer workflow';
  end if;
  if old.user_id = auth.uid() and new.status is distinct from old.status then
    raise exception 'You cannot change your own membership status';
  end if;
  if (old.role = 'manager' or new.role = 'manager') and not v_is_owner then
    raise exception 'Only the owner can assign or change manager permissions';
  end if;
  return new;
end;
$$;
drop trigger if exists workspace_member_admin_guard on public.workspace_members;
create trigger workspace_member_admin_guard
  before update or delete on public.workspace_members
  for each row execute function public.guard_workspace_member_admin_change();

-- -----------------------------------------------------------------------------
-- 5. SHIFT REQUEST WORKFLOWS
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.claim_shift_request(p_request_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_req public.shift_requests%ROWTYPE;
  v_shift public.shifts%ROWTYPE;
  v_other public.shifts%ROWTYPE;
  v_job_title text;
  v_requester_job_title text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in is required'; END IF;

  SELECT * INTO v_req
  FROM public.shift_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND OR v_req.status <> 'open' THEN
    RAISE EXCEPTION 'This request is not open';
  END IF;
  IF v_req.requester_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot claim your own shift';
  END IF;
  IF NOT private.is_workspace_member(v_req.workspace_id) THEN
    RAISE EXCEPTION 'Active workspace membership is required';
  END IF;

  SELECT * INTO v_shift
  FROM public.shifts
  WHERE id = v_req.shift_id
    AND workspace_id = v_req.workspace_id
  FOR UPDATE;

  IF NOT FOUND OR v_shift.status <> 'published'
     OR v_shift.assigned_user_id IS DISTINCT FROM v_req.requester_id THEN
    RAISE EXCEPTION 'The original published shift is no longer assigned to the requester';
  END IF;

  SELECT wm.job_title INTO v_job_title
  FROM public.workspace_members wm
  WHERE wm.workspace_id = v_req.workspace_id
    AND wm.user_id = auth.uid()
    AND wm.status = 'active';

  IF v_req.request_type = 'cover' THEN
    IF v_req.requested_shift_id IS NOT NULL THEN
      RAISE EXCEPTION 'A cover request cannot include an exchange shift';
    END IF;
    IF lower(coalesce(v_job_title, '')) <> lower(v_shift.role_title) THEN
      RAISE EXCEPTION 'Your job title does not match the shift requirement';
    END IF;
  ELSIF v_req.request_type = 'exchange' THEN
    IF v_req.requested_shift_id IS NULL OR v_req.requested_shift_id = v_req.shift_id THEN
      RAISE EXCEPTION 'A different published exchange shift is required';
    END IF;

    SELECT * INTO v_other
    FROM public.shifts
    WHERE id = v_req.requested_shift_id
      AND workspace_id = v_req.workspace_id
    FOR UPDATE;

    IF NOT FOUND OR v_other.status <> 'published'
       OR v_other.assigned_user_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'Only the employee assigned to the selected exchange shift can claim it';
    END IF;

    IF lower(coalesce(v_job_title, '')) <> lower(v_shift.role_title) THEN
      RAISE EXCEPTION 'Your job title does not match the original shift requirement';
    END IF;

    SELECT wm.job_title INTO v_requester_job_title
    FROM public.workspace_members wm
    WHERE wm.workspace_id = v_req.workspace_id
      AND wm.user_id = v_req.requester_id
      AND wm.status = 'active';

    IF lower(coalesce(v_requester_job_title, '')) <> lower(v_other.role_title) THEN
      RAISE EXCEPTION 'The requester is not qualified for the selected exchange shift';
    END IF;
  ELSE
    RAISE EXCEPTION 'Unsupported shift request type';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.shifts s
    WHERE s.workspace_id = v_req.workspace_id
      AND s.assigned_user_id = auth.uid()
      AND s.work_date = v_shift.work_date
      AND s.id <> v_shift.id
      AND (v_other.id IS NULL OR s.id <> v_other.id)
      AND s.status <> 'cancelled'
      AND s.starts_at < v_shift.ends_at
      AND v_shift.starts_at < s.ends_at
  ) THEN
    RAISE EXCEPTION 'You already have an overlapping shift';
  END IF;

  UPDATE public.shift_requests
  SET claimant_id = auth.uid(), status = 'claimed', updated_at = pg_catalog.now()
  WHERE id = p_request_id;

  INSERT INTO public.notifications(workspace_id, user_id, title, body)
  SELECT v_req.workspace_id, wm.user_id,
         CASE WHEN v_req.request_type = 'exchange' THEN 'Shift exchange needs review' ELSE 'Shift claim needs review' END,
         CASE WHEN v_req.request_type = 'exchange' THEN 'A teammate has offered a shift exchange. Please review it.' ELSE 'A team member has offered to cover a shift. Please review the request.' END
  FROM public.workspace_members wm
  WHERE wm.workspace_id = v_req.workspace_id
    AND wm.role IN ('owner', 'manager')
    AND wm.status = 'active';
END;
$function$;

CREATE OR REPLACE FUNCTION public.decide_shift_request(
  p_request_id uuid,
  p_approve boolean,
  p_note text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_req public.shift_requests%ROWTYPE;
  v_shift public.shifts%ROWTYPE;
  v_other public.shifts%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in is required'; END IF;

  SELECT * INTO v_req
  FROM public.shift_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND OR v_req.status <> 'claimed' THEN
    RAISE EXCEPTION 'This request is not awaiting a decision';
  END IF;
  IF NOT private.is_workspace_manager(v_req.workspace_id) THEN
    RAISE EXCEPTION 'Manager permission is required';
  END IF;

  IF p_approve THEN
    IF v_req.claimant_id IS NULL THEN
      RAISE EXCEPTION 'No team member has claimed this request';
    END IF;

    IF v_req.request_type = 'exchange' AND v_req.requested_shift_id IS NOT NULL THEN
      -- Serialize approvals for the same pair of shifts and lock in stable UUID order.
      PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(
          v_req.workspace_id::text || ':' ||
          LEAST(v_req.shift_id::text, v_req.requested_shift_id::text) || ':' ||
          GREATEST(v_req.shift_id::text, v_req.requested_shift_id::text),
          0
        )
      );

      PERFORM s.id
      FROM public.shifts s
      WHERE s.workspace_id = v_req.workspace_id
        AND s.id IN (v_req.shift_id, v_req.requested_shift_id)
      ORDER BY s.id
      FOR UPDATE;

      SELECT * INTO v_shift
      FROM public.shifts
      WHERE id = v_req.shift_id AND workspace_id = v_req.workspace_id;
      SELECT * INTO v_other
      FROM public.shifts
      WHERE id = v_req.requested_shift_id AND workspace_id = v_req.workspace_id;

      IF v_shift.id IS NULL OR v_other.id IS NULL
         OR v_shift.status <> 'published' OR v_other.status <> 'published'
         OR v_shift.assigned_user_id IS DISTINCT FROM v_req.requester_id
         OR v_other.assigned_user_id IS DISTINCT FROM v_req.claimant_id THEN
        RAISE EXCEPTION 'One or both exchange shifts are no longer available';
      END IF;

      -- Clear both assignments first. This lets the assignment guard validate the
      -- final swap rather than reject a valid swap because the other old assignment
      -- has not yet been moved. Any later error rolls the complete transaction back.
      UPDATE public.shifts
      SET assigned_user_id = NULL, updated_at = pg_catalog.now()
      WHERE id IN (v_shift.id, v_other.id);

      UPDATE public.shifts s
      SET assigned_user_id = CASE
            WHEN s.id = v_shift.id THEN v_req.claimant_id
            WHEN s.id = v_other.id THEN v_req.requester_id
          END,
          updated_at = pg_catalog.now()
      WHERE s.id IN (v_shift.id, v_other.id);
    ELSE
      SELECT * INTO v_shift
      FROM public.shifts
      WHERE id = v_req.shift_id
        AND workspace_id = v_req.workspace_id
      FOR UPDATE;

      IF NOT FOUND OR v_shift.status <> 'published'
         OR v_shift.assigned_user_id IS DISTINCT FROM v_req.requester_id THEN
        RAISE EXCEPTION 'The original shift is no longer assigned to the requester';
      END IF;

      UPDATE public.shifts
      SET assigned_user_id = v_req.claimant_id, updated_at = pg_catalog.now()
      WHERE id = v_shift.id;
    END IF;

    UPDATE public.shift_requests
    SET status = 'approved', decision_note = p_note,
        decided_by = auth.uid(), updated_at = pg_catalog.now()
    WHERE id = p_request_id;
  ELSE
    UPDATE public.shift_requests
    SET status = 'declined', decision_note = p_note,
        decided_by = auth.uid(), updated_at = pg_catalog.now()
    WHERE id = p_request_id;
  END IF;

  INSERT INTO public.notifications(workspace_id, user_id, title, body)
  VALUES (
    v_req.workspace_id, v_req.requester_id,
    CASE WHEN p_approve THEN 'Shift request approved' ELSE 'Shift request declined' END,
    COALESCE(NULLIF(pg_catalog.btrim(p_note), ''),
      CASE WHEN p_approve THEN 'Your shift request was approved.' ELSE 'Your shift request was declined.' END)
  );

  IF v_req.claimant_id IS NOT NULL THEN
    INSERT INTO public.notifications(workspace_id, user_id, title, body)
    VALUES (
      v_req.workspace_id, v_req.claimant_id,
      CASE WHEN p_approve THEN 'Shift claim approved' ELSE 'Shift claim declined' END,
      CASE WHEN p_approve THEN 'The schedule has been updated.' ELSE 'The manager declined this shift claim.' END
    );
  END IF;
END;
$function$;

create or replace function public.cancel_shift_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_req public.shift_requests%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in is required'; end if;
  select * into v_req from public.shift_requests where id = p_request_id for update;
  if not found then raise exception 'Request not found'; end if;
  if v_req.requester_id <> auth.uid() then raise exception 'Only the requester can cancel this request'; end if;
  if v_req.status not in ('open','claimed') then raise exception 'This request can no longer be cancelled'; end if;

  update public.shift_requests
  set status = 'cancelled', updated_at = pg_catalog.now()
  where id = p_request_id;

  if v_req.claimant_id is not null then
    insert into public.notifications(workspace_id, user_id, title, body)
    values (v_req.workspace_id, v_req.claimant_id,
      'Shift request cancelled', 'The requester cancelled this shift request.');
  end if;
end;
$$;

-- -----------------------------------------------------------------------------
-- 6. ATTENDANCE, LEAVE AND WEEKLY PUBLISH RPCs
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.clock_in(
  p_workspace_id uuid,
  p_branch_id uuid DEFAULT NULL,
  p_shift_id uuid DEFAULT NULL,
  p_note text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_entry_id uuid;
  v_timezone text;
  v_event_time timestamptz;
  v_work_date date;
BEGIN
  IF auth.uid() IS NULL OR NOT private.is_workspace_member(p_workspace_id) THEN
    RAISE EXCEPTION 'Active workspace membership is required';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_workspace_id::text || ':' || auth.uid()::text || ':clock', 0)
  );

  IF p_branch_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.branches b
    WHERE b.id = p_branch_id AND b.workspace_id = p_workspace_id AND b.is_active
  ) THEN
    RAISE EXCEPTION 'Selected branch is not active in this workspace';
  END IF;

  IF p_shift_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.shifts s
    WHERE s.id = p_shift_id AND s.workspace_id = p_workspace_id
      AND s.assigned_user_id = auth.uid() AND s.status = 'published'
  ) THEN
    RAISE EXCEPTION 'Selected shift is not assigned to you or is not published';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.attendance_records ar
    WHERE ar.workspace_id = p_workspace_id
      AND ar.user_id = auth.uid()
      AND ar.clock_out IS NULL
  ) THEN
    RAISE EXCEPTION 'You are already clocked in';
  END IF;

  SELECT w.timezone INTO v_timezone
  FROM public.workspaces w
  WHERE w.id = p_workspace_id;
  IF v_timezone IS NULL THEN RAISE EXCEPTION 'Workspace not found'; END IF;

  v_event_time := pg_catalog.clock_timestamp();
  v_work_date := (v_event_time AT TIME ZONE v_timezone)::date;

  INSERT INTO public.attendance_records(
    workspace_id, user_id, branch_id, shift_id, work_date, clock_in, note
  ) VALUES (
    p_workspace_id, auth.uid(), p_branch_id, p_shift_id, v_work_date,
    v_event_time, NULLIF(pg_catalog.btrim(p_note), '')
  )
  RETURNING id INTO v_entry_id;

  RETURN v_entry_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.clock_out(p_entry_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_event_time timestamptz;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in is required'; END IF;

  v_event_time := pg_catalog.clock_timestamp();

  UPDATE public.attendance_records
  SET clock_out = GREATEST(v_event_time, clock_in + interval '1 microsecond'),
      updated_at = v_event_time
  WHERE id = p_entry_id
    AND user_id = auth.uid()
    AND clock_out IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Open attendance record was not found for this user';
  END IF;
END;
$function$;

create or replace function public.decide_leave_request(
  p_request_id uuid,
  p_approve boolean,
  p_decision_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_leave public.leave_requests%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in is required'; end if;
  select * into v_leave
  from public.leave_requests
  where id = p_request_id and status = 'pending'
  for update;
  if not found then raise exception 'Pending leave request not found'; end if;
  if not private.is_workspace_manager(v_leave.workspace_id) then
    raise exception 'Manager permission is required';
  end if;

  if p_approve and exists (
    select 1 from public.shifts s
    where s.workspace_id = v_leave.workspace_id
      and s.assigned_user_id = v_leave.user_id
      and s.work_date between v_leave.start_date and v_leave.end_date
      and s.status <> 'cancelled'
  ) then
    raise exception 'Reassign or cancel the employee scheduled shifts before approving this leave';
  end if;

  update public.leave_requests
  set status = case when p_approve then 'approved' else 'declined' end,
      decided_by = auth.uid(), decided_at = pg_catalog.now(),
      decision_note = p_decision_note, updated_at = pg_catalog.now()
  where id = p_request_id;

  insert into public.notifications(workspace_id, user_id, title, body)
  values (
    v_leave.workspace_id, v_leave.user_id,
    case when p_approve then 'Leave request approved' else 'Leave request declined' end,
    coalesce(nullif(pg_catalog.btrim(p_decision_note), ''),
      'Your leave request for ' || v_leave.start_date::text || ' to ' || v_leave.end_date::text ||
      case when p_approve then ' was approved.' else ' was declined.' end)
  );
end;
$$;

create or replace function public.cancel_leave_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_leave public.leave_requests%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in is required'; end if;
  select * into v_leave from public.leave_requests where id = p_request_id for update;
  if not found or v_leave.user_id <> auth.uid() or v_leave.status <> 'pending' then
    raise exception 'Only your own pending leave request can be cancelled';
  end if;
  update public.leave_requests
  set status = 'cancelled', updated_at = pg_catalog.now()
  where id = p_request_id;
end;
$$;

create or replace function public.publish_week(
  p_workspace_id uuid,
  p_week_start date
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if auth.uid() is null or not private.is_workspace_manager(p_workspace_id) then
    raise exception 'Manager permission is required to publish the schedule';
  end if;
  if p_week_start is null then raise exception 'Week start date is required'; end if;

  update public.shifts
  set status = 'published', updated_at = pg_catalog.now()
  where workspace_id = p_workspace_id
    and work_date >= p_week_start
    and work_date < p_week_start + 7
    and status = 'draft';
  get diagnostics v_count = row_count;

  insert into public.weekly_schedule_publications(
    workspace_id, week_start, published_by, published_at, published_shift_count
  ) values (
    p_workspace_id, p_week_start, auth.uid(), pg_catalog.now(), v_count
  ) on conflict (workspace_id, week_start) do update
    set published_by = excluded.published_by,
        published_at = excluded.published_at,
        published_shift_count = excluded.published_shift_count;

  insert into public.notifications(workspace_id, user_id, title, body)
  select p_workspace_id, wm.user_id, 'Weekly schedule published',
    'The schedule for the week starting ' || p_week_start::text || ' is now available.'
  from public.workspace_members wm
  where wm.workspace_id = p_workspace_id and wm.status = 'active';

  return v_count;
end;
$$;

-- Notify managers when a staff member submits leave.
create or replace function public.notify_managers_of_leave_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications(workspace_id, user_id, title, body)
  select new.workspace_id, wm.user_id, 'New leave request',
    'A team member submitted ' || new.leave_type || ' from ' ||
    new.start_date::text || ' to ' || new.end_date::text || '.'
  from public.workspace_members wm
  where wm.workspace_id = new.workspace_id
    and wm.status = 'active'
    and wm.role in ('owner','manager')
    and wm.user_id <> new.user_id;
  return new;
end;
$$;
drop trigger if exists leave_request_notify_managers on public.leave_requests;
create trigger leave_request_notify_managers
  after insert on public.leave_requests
  for each row execute function public.notify_managers_of_leave_request();

-- -----------------------------------------------------------------------------
-- 7. AUDIT LOGS — trigger-written; clients cannot forge or edit audit entries
-- -----------------------------------------------------------------------------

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

-- Only selected business events are recorded. Audit rows are appended by this
-- trigger function; authenticated users receive no direct INSERT/UPDATE/DELETE.
drop trigger if exists audit_shifts_changes on public.shifts;
create trigger audit_shifts_changes after insert or update or delete on public.shifts
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_shift_requests_changes on public.shift_requests;
create trigger audit_shift_requests_changes after insert or update or delete on public.shift_requests
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_branches_changes on public.branches;
create trigger audit_branches_changes after insert or update or delete on public.branches
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_attendance_changes on public.attendance_records;
create trigger audit_attendance_changes after insert or update or delete on public.attendance_records
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_leave_changes on public.leave_requests;
create trigger audit_leave_changes after insert or update or delete on public.leave_requests
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_member_changes on public.workspace_members;
create trigger audit_member_changes after insert or update or delete on public.workspace_members
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_pay_rate_changes on public.member_pay_rates;
create trigger audit_pay_rate_changes after insert or update or delete on public.member_pay_rates
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_publications_changes on public.weekly_schedule_publications;
create trigger audit_publications_changes after insert or update or delete on public.weekly_schedule_publications
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_inventory_items_changes on public.inventory_items;
create trigger audit_inventory_items_changes after insert or update on public.inventory_items
  for each row execute function public.write_workspace_audit_log();
drop trigger if exists audit_inventory_movements_changes on public.inventory_stock_movements;
create trigger audit_inventory_movements_changes after insert on public.inventory_stock_movements
  for each row execute function public.write_workspace_audit_log();

-- -----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY POLICIES
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invites enable row level security;
alter table public.branches enable row level security;
alter table public.shifts enable row level security;
alter table public.shift_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.availability enable row level security;
alter table public.attendance_records enable row level security;
alter table public.leave_requests enable row level security;
alter table public.weekly_schedule_publications enable row level security;
alter table public.member_pay_rates enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.integration_connections enable row level security;
alter table public.audit_logs enable row level security;
alter table public.tasks enable row level security;
alter table public.inventory_items enable row level security;
alter table public.inventory_stock_movements enable row level security;

-- Profiles: self plus active teammates; users can edit only their own profile.
drop policy if exists profiles_read_self_or_teammates on public.profiles;
create policy profiles_read_self_or_teammates on public.profiles
  for select to authenticated using (
    id = (select auth.uid()) or exists (
      select 1 from public.workspace_members target
      where target.user_id = profiles.id and target.status = 'active'
        and private.is_workspace_member(target.workspace_id)
    )
  );
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Workspaces and members.
drop policy if exists workspaces_read_members on public.workspaces;
create policy workspaces_read_members on public.workspaces
  for select to authenticated using (private.is_workspace_member(id));
drop policy if exists workspaces_update_managers on public.workspaces;
create policy workspaces_update_managers on public.workspaces
  for update to authenticated using (private.is_workspace_manager(id))
  with check (private.is_workspace_manager(id));

drop policy if exists members_read_workspace on public.workspace_members;
create policy members_read_workspace on public.workspace_members
  for select to authenticated using (private.is_workspace_member(workspace_id));
drop policy if exists members_update_managers on public.workspace_members;
create policy members_update_managers on public.workspace_members
  for update to authenticated using (private.is_workspace_manager(workspace_id))
  with check (private.is_workspace_manager(workspace_id));
drop policy if exists members_delete_managers on public.workspace_members;
create policy members_delete_managers on public.workspace_members
  for delete to authenticated using (private.is_workspace_manager(workspace_id));

-- Invitations are readable by managers only; creation/acceptance uses RPCs.
drop policy if exists invites_read_managers on public.workspace_invites;
create policy invites_read_managers on public.workspace_invites
  for select to authenticated using (private.is_workspace_manager(workspace_id));

-- Branches: members can view; managers can manage.
drop policy if exists branches_read_members on public.branches;
create policy branches_read_members on public.branches
  for select to authenticated using (private.is_workspace_member(workspace_id));
drop policy if exists branches_insert_managers on public.branches;
create policy branches_insert_managers on public.branches
  for insert to authenticated with check (
    private.is_workspace_manager(workspace_id) and created_by = (select auth.uid())
  );
drop policy if exists branches_update_managers on public.branches;
create policy branches_update_managers on public.branches
  for update to authenticated using (private.is_workspace_manager(workspace_id))
  with check (private.is_workspace_manager(workspace_id));
drop policy if exists branches_delete_managers on public.branches;
create policy branches_delete_managers on public.branches
  for delete to authenticated using (private.is_workspace_manager(workspace_id));

-- Shifts: staff see published shifts, managers see drafts too.
drop policy if exists shifts_read_members on public.shifts;
create policy shifts_read_members on public.shifts
  for select to authenticated using (
    private.is_workspace_member(workspace_id)
    and (status = 'published' or private.is_workspace_manager(workspace_id))
  );
drop policy if exists shifts_insert_managers on public.shifts;
create policy shifts_insert_managers on public.shifts
  for insert to authenticated with check (
    private.is_workspace_manager(workspace_id) and created_by = (select auth.uid())
  );
drop policy if exists shifts_update_managers on public.shifts;
create policy shifts_update_managers on public.shifts
  for update to authenticated using (private.is_workspace_manager(workspace_id))
  with check (private.is_workspace_manager(workspace_id));
drop policy if exists shifts_delete_managers on public.shifts;
create policy shifts_delete_managers on public.shifts
  for delete to authenticated using (private.is_workspace_manager(workspace_id));

-- Shift requests: members read, employees submit for their own assigned shift;
-- all state transitions happen through SECURITY DEFINER RPCs.
drop policy if exists requests_read_members on public.shift_requests;
create policy requests_read_members on public.shift_requests
  for select to authenticated using (private.is_workspace_member(workspace_id));
drop policy if exists requests_create_own_assigned_shift on public.shift_requests;
create policy requests_create_own_assigned_shift on public.shift_requests
  for insert to authenticated with check (
    requester_id = (select auth.uid())
    and private.is_workspace_member(workspace_id)
    and exists (
      select 1 from public.shifts s
      where s.id = shift_id and s.workspace_id = shift_requests.workspace_id
        and s.assigned_user_id = (select auth.uid()) and s.status = 'published'
    )
    and claimant_id is null and status = 'open' and decided_by is null
    and (
      (request_type = 'cover' and requested_shift_id is null)
      or (
        request_type = 'exchange'
        and requested_shift_id is not null
        and requested_shift_id <> shift_id
        and exists (
          select 1 from public.shifts requested
          where requested.id = shift_requests.requested_shift_id
            and requested.workspace_id = shift_requests.workspace_id
            and requested.assigned_user_id is not null
            and requested.assigned_user_id <> (select auth.uid())
            and requested.status = 'published'
        )
      )
    )
  );

-- Notifications: users read their own; UPDATE is column-limited to read_at below.
drop policy if exists notifications_read_own on public.notifications;
create policy notifications_read_own on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists notifications_mark_own on public.notifications;
create policy notifications_mark_own on public.notifications
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and private.is_workspace_member(workspace_id));

-- Availability: self-managed; managers can read their team.
drop policy if exists availability_read_self_or_manager on public.availability;
create policy availability_read_self_or_manager on public.availability
  for select to authenticated using (
    user_id = (select auth.uid()) or private.is_workspace_manager(workspace_id)
  );
drop policy if exists availability_insert_self on public.availability;
create policy availability_insert_self on public.availability
  for insert to authenticated with check (
    user_id = (select auth.uid()) and private.is_workspace_member(workspace_id)
  );
drop policy if exists availability_update_self on public.availability;
create policy availability_update_self on public.availability
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and private.is_workspace_member(workspace_id));
drop policy if exists availability_delete_self on public.availability;
create policy availability_delete_self on public.availability
  for delete to authenticated using (user_id = (select auth.uid()) and private.is_workspace_member(workspace_id));

-- Attendance: read self or manager. Writes are RPC-only (server timestamps).
drop policy if exists attendance_read_self_or_manager on public.attendance_records;
create policy attendance_read_self_or_manager on public.attendance_records
  for select to authenticated using (
    user_id = (select auth.uid()) or private.is_workspace_manager(workspace_id)
  );

-- Leave: self submits; manager reads team; decisions are RPC-only.
drop policy if exists leave_read_self_or_manager on public.leave_requests;
create policy leave_read_self_or_manager on public.leave_requests
  for select to authenticated using (
    user_id = (select auth.uid()) or private.is_workspace_manager(workspace_id)
  );
drop policy if exists leave_insert_self on public.leave_requests;
create policy leave_insert_self on public.leave_requests
  for insert to authenticated with check (
    user_id = (select auth.uid()) and private.is_workspace_member(workspace_id)
    and status = 'pending' and decided_by is null and decided_at is null
  );

-- Publication records are readable by members; publish through RPC only.
drop policy if exists publications_read_members on public.weekly_schedule_publications;
create policy publications_read_members on public.weekly_schedule_publications
  for select to authenticated using (private.is_workspace_member(workspace_id));

-- Personal notification preferences.
drop policy if exists notification_preferences_read_own on public.notification_preferences;
create policy notification_preferences_read_own on public.notification_preferences
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists notification_preferences_insert_own on public.notification_preferences;
create policy notification_preferences_insert_own on public.notification_preferences
  for insert to authenticated with check (
    user_id = (select auth.uid()) and private.is_workspace_member(workspace_id)
  );
drop policy if exists notification_preferences_update_own on public.notification_preferences;
create policy notification_preferences_update_own on public.notification_preferences
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and private.is_workspace_member(workspace_id));

-- Integration metadata and audit history are manager-readable only.
drop policy if exists integrations_read_managers on public.integration_connections;
create policy integrations_read_managers on public.integration_connections
  for select to authenticated using (private.is_workspace_manager(workspace_id));
drop policy if exists audit_read_managers on public.audit_logs;
create policy audit_read_managers on public.audit_logs
  for select to authenticated using (private.is_workspace_manager(workspace_id));


-- Tasks: managers see and administer workspace tasks; staff see only tasks assigned to them.
drop policy if exists tasks_read_assigned_or_managers on public.tasks;
create policy tasks_read_assigned_or_managers on public.tasks
  for select to authenticated using (
    private.is_workspace_manager(workspace_id) or assigned_to = (select auth.uid())
  );
drop policy if exists tasks_insert_managers on public.tasks;
create policy tasks_insert_managers on public.tasks
  for insert to authenticated with check (
    private.is_workspace_manager(workspace_id) and created_by = (select auth.uid())
  );
drop policy if exists tasks_update_managers on public.tasks;
create policy tasks_update_managers on public.tasks
  for update to authenticated using (
    private.is_workspace_manager(workspace_id) or assigned_to = (select auth.uid())
  ) with check (
    private.is_workspace_manager(workspace_id) or assigned_to = (select auth.uid())
  );
drop policy if exists tasks_delete_managers on public.tasks;
create policy tasks_delete_managers on public.tasks
  for delete to authenticated using (private.is_workspace_manager(workspace_id));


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

-- Pay rates are private to workspace managers.
drop policy if exists pay_rates_read_managers on public.member_pay_rates;
create policy pay_rates_read_managers on public.member_pay_rates
  for select to authenticated using (private.is_workspace_manager(workspace_id));
drop policy if exists pay_rates_insert_managers on public.member_pay_rates;
create policy pay_rates_insert_managers on public.member_pay_rates
  for insert to authenticated with check (
    private.is_workspace_manager(workspace_id) and updated_by = (select auth.uid())
  );
drop policy if exists pay_rates_update_managers on public.member_pay_rates;
create policy pay_rates_update_managers on public.member_pay_rates
  for update to authenticated using (private.is_workspace_manager(workspace_id))
  with check (private.is_workspace_manager(workspace_id) and updated_by = (select auth.uid()));

-- -----------------------------------------------------------------------------

-- -----------------------------------------------------------------------------
-- 8A. TASK OPERATIONS — manager-controlled task assignment and self status
-- -----------------------------------------------------------------------------

create or replace function public.create_workspace_task(
  p_workspace_id uuid, p_title text, p_description text, p_assigned_to uuid,
  p_branch_id uuid, p_due_at timestamptz, p_priority text
)
returns uuid language plpgsql security invoker set search_path = ''
as $$
declare v_task_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign-in required'; end if;
  if not private.is_workspace_manager(p_workspace_id) then raise exception 'Manager permission required'; end if;
  if pg_catalog.char_length(pg_catalog.btrim(coalesce(p_title,''))) not between 3 and 160 then
    raise exception 'Task title must be 3 to 160 characters';
  end if;
  if coalesce(p_priority,'normal') not in ('low','normal','high','urgent') then
    raise exception 'Invalid task priority';
  end if;
  if p_assigned_to is not null and not exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id=p_workspace_id and wm.user_id=p_assigned_to and wm.status='active'
  ) then raise exception 'Assignee must be an active workspace member'; end if;
  if p_branch_id is not null and not exists (
    select 1 from public.branches b where b.id=p_branch_id and b.workspace_id=p_workspace_id and b.is_active
  ) then raise exception 'Choose an active location in this workspace'; end if;
  insert into public.tasks(workspace_id,title,description,assigned_to,branch_id,due_at,priority)
  values (p_workspace_id,pg_catalog.btrim(p_title),nullif(pg_catalog.btrim(coalesce(p_description,'')), ''),
    p_assigned_to,p_branch_id,p_due_at,coalesce(p_priority,'normal'))
  returning id into v_task_id;
  return v_task_id;
end;
$$;

create or replace function public.update_workspace_task(
  p_task_id uuid, p_title text, p_description text, p_assigned_to uuid,
  p_branch_id uuid, p_due_at timestamptz, p_priority text, p_status text
)
returns void language plpgsql security invoker set search_path = ''
as $$
declare v_workspace_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign-in required'; end if;
  select t.workspace_id into v_workspace_id from public.tasks t where t.id=p_task_id;
  if v_workspace_id is null then raise exception 'Task not found'; end if;
  if not private.is_workspace_manager(v_workspace_id) then raise exception 'Manager permission required'; end if;
  if pg_catalog.char_length(pg_catalog.btrim(coalesce(p_title,''))) not between 3 and 160 then
    raise exception 'Task title must be 3 to 160 characters';
  end if;
  if p_priority is null or p_priority not in ('low','normal','high','urgent')
     or p_status is null or p_status not in ('todo','in_progress','blocked','done') then
    raise exception 'Invalid task priority or status';
  end if;
  if p_assigned_to is not null and not exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id=v_workspace_id and wm.user_id=p_assigned_to and wm.status='active'
  ) then raise exception 'Assignee must be an active workspace member'; end if;
  if p_branch_id is not null and not exists (
    select 1 from public.branches b where b.id=p_branch_id and b.workspace_id=v_workspace_id and b.is_active
  ) then raise exception 'Choose an active location in this workspace'; end if;
  update public.tasks set title=pg_catalog.btrim(p_title),
    description=nullif(pg_catalog.btrim(coalesce(p_description,'')), ''),
    assigned_to=p_assigned_to,branch_id=p_branch_id,due_at=p_due_at,
    priority=p_priority,status=p_status
  where id=p_task_id and workspace_id=v_workspace_id;
end;
$$;

create or replace function public.update_my_task_status(p_task_id uuid, p_status text)
returns void language plpgsql security invoker set search_path = ''
as $$
declare v_workspace_id uuid; v_assigned_to uuid;
begin
  if auth.uid() is null then raise exception 'Sign-in required'; end if;
  if p_status is null or p_status not in ('todo','in_progress','blocked','done') then raise exception 'Invalid task status'; end if;
  select t.workspace_id,t.assigned_to into v_workspace_id,v_assigned_to
  from public.tasks t where t.id=p_task_id;
  if v_workspace_id is null then raise exception 'Task not found'; end if;
  if v_assigned_to is distinct from auth.uid() and not private.is_workspace_manager(v_workspace_id) then
    raise exception 'You can update only tasks assigned to you';
  end if;
  if not private.is_workspace_member(v_workspace_id) then raise exception 'Active workspace membership required'; end if;
  update public.tasks set status=p_status where id=p_task_id and workspace_id=v_workspace_id;
end;
$$;


-- -----------------------------------------------------------------------------
-- 8B. INVENTORY — append-only branch stock ledger
-- -----------------------------------------------------------------------------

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

-- 9. EXPLICIT API GRANTS (revoke defaults, then restore only intended rights)
-- -----------------------------------------------------------------------------

-- Supabase projects may ship with broad default table grants for `authenticated`.
-- Remove them before applying the explicit least-privilege grants below. RLS alone
-- is not a substitute for SQL privileges: a permissive table grant can still let
-- a client attempt operations that the app never intended to expose.
revoke all privileges on all tables in schema public from anon, authenticated, public;
revoke all privileges on all sequences in schema public from anon, authenticated, public;
revoke all privileges on schema public from anon, public;
grant usage on schema public to authenticated;

-- Default deny for future objects created by the role running this fresh install.
alter default privileges in schema public revoke all on tables from anon, authenticated, public;
alter default privileges in schema public revoke all on sequences from anon, authenticated, public;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- Read/update own profile only; signup profile row is created by the Auth trigger.
grant select on public.profiles to authenticated;
grant update (full_name, avatar_path, phone, timezone) on public.profiles to authenticated;

grant select on public.workspaces to authenticated;
grant update (name, timezone, currency_code, industry, week_starts) on public.workspaces to authenticated;

grant select on public.workspace_members to authenticated;
grant update (role, job_title, status) on public.workspace_members to authenticated;
grant delete on public.workspace_members to authenticated;

grant select on public.workspace_invites to authenticated;

-- INSERT grants omit actor/owner ids: defaults or triggers derive them from auth.uid().
grant select, delete on public.branches to authenticated;
revoke insert on public.branches from authenticated;
grant insert (workspace_id, name, address) on public.branches to authenticated;
grant update (name, address, is_active) on public.branches to authenticated;

grant select, delete on public.shifts to authenticated;
revoke insert on public.shifts from authenticated;
grant insert (workspace_id, branch_id, assigned_user_id, role_title, work_date, starts_at, ends_at, location, notes, status) on public.shifts to authenticated;
grant update (branch_id, assigned_user_id, role_title, work_date, starts_at, ends_at, location, notes, status) on public.shifts to authenticated;

grant select on public.shift_requests to authenticated;
revoke insert on public.shift_requests from authenticated;
grant insert (workspace_id, shift_id, request_type, requested_shift_id, note) on public.shift_requests to authenticated;

grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

grant select, delete on public.availability to authenticated;
revoke insert on public.availability from authenticated;
grant insert (workspace_id, weekday, preference, note) on public.availability to authenticated;
grant update (weekday, preference, note) on public.availability to authenticated;

grant select on public.attendance_records to authenticated;
grant select on public.leave_requests to authenticated;
revoke insert on public.leave_requests from authenticated;
grant insert (workspace_id, leave_type, start_date, end_date, reason) on public.leave_requests to authenticated;

grant select on public.weekly_schedule_publications to authenticated;
grant select on public.notification_preferences to authenticated;
revoke insert on public.notification_preferences from authenticated;
grant insert (workspace_id, schedule_updates, request_updates, shift_reminders, weekly_summary, email_enabled, push_enabled) on public.notification_preferences to authenticated;
grant update (schedule_updates, request_updates, shift_reminders, weekly_summary, email_enabled, push_enabled) on public.notification_preferences to authenticated;

grant select on public.integration_connections to authenticated;
grant select on public.audit_logs to authenticated;
grant select on public.tasks to authenticated;
revoke delete on public.tasks from authenticated;
grant insert (workspace_id, title, description, assigned_to, branch_id, due_at, priority) on public.tasks to authenticated;
grant update (title, description, assigned_to, branch_id, due_at, priority, status) on public.tasks to authenticated;

grant select on public.inventory_items to authenticated;
revoke insert on public.inventory_items from authenticated;
grant insert (workspace_id, sku, name, category, unit, low_stock_threshold) on public.inventory_items to authenticated;
revoke update on public.inventory_items from authenticated;
grant update (sku, name, category, unit, low_stock_threshold, is_active) on public.inventory_items to authenticated;
grant select on public.inventory_stock_movements to authenticated;
grant select on public.inventory_stock_balances to authenticated;
revoke insert, update, delete on public.inventory_stock_movements from authenticated;

grant select on public.member_pay_rates to authenticated;
revoke insert on public.member_pay_rates from authenticated;
grant insert (workspace_id, user_id, hourly_rate, currency_code) on public.member_pay_rates to authenticated;
revoke update on public.member_pay_rates from authenticated;
grant update (hourly_rate, currency_code) on public.member_pay_rates to authenticated;

-- Revoke default PUBLIC function execution. Grant only what the authenticated
-- app needs; trigger functions are not directly callable by clients.
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
revoke all on function public.guard_profile_avatar_path() from public, anon, authenticated;
revoke all on function public.create_default_workspace_branch() from public, anon, authenticated;
revoke all on function public.guard_shift_assignment() from public, anon, authenticated;
revoke all on function public.guard_workspace_member_admin_change() from public, anon, authenticated;
revoke all on function public.notify_managers_of_leave_request() from public, anon, authenticated;
revoke all on function public.write_workspace_audit_log() from public, anon, authenticated;
revoke all on function public.guard_task_mutation() from public, anon, authenticated;
revoke all on function public.guard_inventory_item_mutation() from public, anon, authenticated;
revoke all on function public.guard_inventory_movement_insert() from public, anon, authenticated;
revoke all on function public.create_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text) from public, anon;
revoke all on function public.update_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text,text) from public, anon;
revoke all on function public.update_my_task_status(uuid,text) from public, anon;
revoke all on function public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text) from public, anon;
revoke all on function public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text) from public, anon;

revoke all on function private.is_workspace_member(uuid) from public, anon;
revoke all on function private.is_workspace_manager(uuid) from public, anon;
revoke all on function private.set_member_pay_rate_actor() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.is_workspace_manager(uuid) to authenticated;

revoke all on function public.create_workspace(text,text,text) from public, anon;
revoke all on function public.create_workspace_invite(uuid,text,text,text) from public, anon;
revoke all on function public.accept_workspace_invite(text) from public, anon;
revoke all on function public.claim_shift_request(uuid) from public, anon;
revoke all on function public.decide_shift_request(uuid,boolean,text) from public, anon;
revoke all on function public.cancel_shift_request(uuid) from public, anon;
revoke all on function public.clock_in(uuid,uuid,uuid,text) from public, anon;
revoke all on function public.clock_out(uuid) from public, anon;
revoke all on function public.decide_leave_request(uuid,boolean,text) from public, anon;
revoke all on function public.cancel_leave_request(uuid) from public, anon;
revoke all on function public.publish_week(uuid,date) from public, anon;

grant execute on function public.create_workspace(text,text,text) to authenticated;
grant execute on function public.create_workspace_invite(uuid,text,text,text) to authenticated;
grant execute on function public.accept_workspace_invite(text) to authenticated;
grant execute on function public.claim_shift_request(uuid) to authenticated;
grant execute on function public.decide_shift_request(uuid,boolean,text) to authenticated;
grant execute on function public.cancel_shift_request(uuid) to authenticated;
grant execute on function public.clock_in(uuid,uuid,uuid,text) to authenticated;
grant execute on function public.clock_out(uuid) to authenticated;
grant execute on function public.decide_leave_request(uuid,boolean,text) to authenticated;
grant execute on function public.cancel_leave_request(uuid) to authenticated;
grant execute on function public.publish_week(uuid,date) to authenticated;
grant execute on function public.create_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text) to authenticated;
grant execute on function public.update_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text,text) to authenticated;
grant execute on function public.update_my_task_status(uuid,text) to authenticated;
grant execute on function public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text) to authenticated;
grant execute on function public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text) to authenticated;

-- -----------------------------------------------------------------------------
-- 10. PRIVATE PROFILE PHOTO STORAGE
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'rotaboard-avatars', 'rotaboard-avatars', false, 2097152,
  array['image/jpeg','image/png','image/webp']::text[]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg','image/png','image/webp']::text[];

-- Avatar object path format: <auth-user-uuid>/<random-file-name>.<ext>
drop policy if exists rotaboard_avatar_select_teammates on storage.objects;
create policy rotaboard_avatar_select_teammates on storage.objects
  for select to authenticated using (
    bucket_id = 'rotaboard-avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1
        from public.workspace_members target_member
        where target_member.user_id::text = (storage.foldername(name))[1]
          and target_member.status = 'active'
          and private.is_workspace_member(target_member.workspace_id)
      )
    )
  );
drop policy if exists rotaboard_avatar_insert_own on storage.objects;
create policy rotaboard_avatar_insert_own on storage.objects
  for insert to authenticated with check (
    bucket_id = 'rotaboard-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists rotaboard_avatar_update_own on storage.objects;
create policy rotaboard_avatar_update_own on storage.objects
  for update to authenticated using (
    bucket_id = 'rotaboard-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  ) with check (
    bucket_id = 'rotaboard-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists rotaboard_avatar_delete_own on storage.objects;
create policy rotaboard_avatar_delete_own on storage.objects
  for delete to authenticated using (
    bucket_id = 'rotaboard-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- -----------------------------------------------------------------------------
-- 11. REALTIME PUBLICATION FOR CROSS-DEVICE UPDATES
-- -----------------------------------------------------------------------------

do $$
declare
  v_table text;
begin
  foreach v_table in array array[
    'profiles','workspace_members','shifts','shift_requests','notifications',
    'availability','branches','attendance_records','leave_requests',
    'weekly_schedule_publications','audit_logs','tasks','inventory_items','inventory_stock_movements'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', v_table);
    exception
      when duplicate_object then null;
      when undefined_object then
        raise notice 'supabase_realtime publication is not available yet; enable Realtime for Rotaboard tables in Dashboard later.';
        exit;
    end;
  end loop;
end;
$$;

commit;

-- -----------------------------------------------------------------------------
-- 12. QUICK VERIFICATION (run separately after the script succeeds)
-- -----------------------------------------------------------------------------
-- select table_name from information_schema.tables
-- where table_schema = 'public' and table_type = 'BASE TABLE'
-- order by table_name;
--
-- select tablename, rowsecurity from pg_tables
-- where schemaname = 'public' order by tablename;
--
-- select id, name, public, file_size_limit from storage.buckets
-- where id = 'rotaboard-avatars';


