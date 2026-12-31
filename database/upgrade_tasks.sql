-- Rotaboard Task & Operations additive upgrade.
-- Apply only to the existing 16-table workforce schema that predates tasks.
-- This script does not rerun database/schema.sql and does not alter existing business rows.
begin;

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

create index if not exists tasks_workspace_status_due_idx
  on public.tasks(workspace_id, status, due_at);
create index if not exists tasks_assigned_to_workspace_idx
  on public.tasks(assigned_to, workspace_id);
create index if not exists tasks_branch_id_idx on public.tasks(branch_id);
create index if not exists tasks_created_by_idx on public.tasks(created_by);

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

alter table public.tasks enable row level security;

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

revoke all on table public.tasks from anon, authenticated, public;
grant select on public.tasks to authenticated;
grant insert (workspace_id, title, description, assigned_to, branch_id, due_at, priority)
  on public.tasks to authenticated;
grant update (title, description, assigned_to, branch_id, due_at, priority, status)
  on public.tasks to authenticated;
revoke delete on public.tasks from authenticated;

revoke all on function public.guard_task_mutation() from public, anon, authenticated;
revoke all on function public.create_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text) from public, anon;
revoke all on function public.update_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text,text) from public, anon;
revoke all on function public.update_my_task_status(uuid,text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.is_workspace_manager(uuid) to authenticated;
grant execute on function public.create_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text) to authenticated;
grant execute on function public.update_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text,text) to authenticated;
grant execute on function public.update_my_task_status(uuid,text) to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.tasks;
exception
  when duplicate_object then null;
  when undefined_object then
    raise notice 'supabase_realtime publication is not available; enable Realtime for tasks later.';
end;
$$;

commit;
