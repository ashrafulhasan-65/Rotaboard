-- =============================================================================
-- ROTABOARD OPTIONAL DEMO SEED
-- Creates sample workforce records for ONE dedicated demo Auth user.
-- Do not use a real employee/customer account for this demo seed.
--
-- BEFORE RUNNING:
-- 1) Create a dedicated demo user in Supabase Authentication > Users.
-- 2) Copy that user's UUID and replace the UUID below.
-- 3) Run this file in the Supabase SQL Editor after schema.sql.
--
-- Safe to re-run: inserts are guarded or use conflict-safe upserts.
-- It creates a demo workspace, its owner membership, one branch,
-- three future shifts, weekday availability and one sample attendance row.
-- =============================================================================

begin;

do $$
declare
  -- Replace this with the UUID of a dedicated, non-personal demo Auth user.
  v_demo_user_id uuid := '00000000-0000-0000-0000-000000000000';
  v_workspace_id uuid;
  v_branch_id uuid;
begin
  if v_demo_user_id = '00000000-0000-0000-0000-000000000000' then
    raise exception 'Replace v_demo_user_id in database/seed.sql with your dedicated demo Auth user UUID.';
  end if;

  if not exists (select 1 from auth.users where id = v_demo_user_id) then
    raise exception 'The supplied demo Auth user UUID was not found in auth.users.';
  end if;

  -- The auth-user trigger in schema.sql normally creates the profile automatically.
  insert into public.profiles (id, full_name, timezone)
  values (v_demo_user_id, 'Rotaboard Demo Manager', 'Asia/Dhaka')
  on conflict (id) do update
    set full_name = excluded.full_name,
        timezone = excluded.timezone;

  select id into v_workspace_id
  from public.workspaces
  where created_by = v_demo_user_id and name = 'Rotaboard Demo Café'
  order by created_at
  limit 1;

  if v_workspace_id is null then
    insert into public.workspaces (name, timezone, currency_code, industry, week_starts, created_by)
    values ('Rotaboard Demo Café', 'Asia/Dhaka', 'BDT', 'Hospitality', 'Monday', v_demo_user_id)
    returning id into v_workspace_id;
  end if;

  insert into public.workspace_members (workspace_id, user_id, role, job_title, status)
  values (v_workspace_id, v_demo_user_id, 'owner', 'Workspace owner', 'active')
  on conflict (workspace_id, user_id) do update
    set role = 'owner', job_title = 'Workspace owner', status = 'active';

  select id into v_branch_id
  from public.branches
  where workspace_id = v_workspace_id and name = 'Main Café'
  limit 1;

  if v_branch_id is null then
    insert into public.branches (workspace_id, name, address, created_by)
    values (v_workspace_id, 'Main Café', 'Demo location', v_demo_user_id)
    returning id into v_branch_id;
  end if;

  insert into public.shifts
    (workspace_id, branch_id, assigned_user_id, role_title, work_date, starts_at, ends_at, location, notes, status, created_by)
  select v_workspace_id, v_branch_id, v_demo_user_id, sample.role_title,
         current_date + sample.day_offset, sample.starts_at, sample.ends_at,
         'Main Café', 'Sample seed record — replace with real schedule data.', 'published', v_demo_user_id
  from (values
    ('Barista'::text, 1, time '08:00', time '16:00'),
    ('Cashier'::text, 2, time '10:00', time '18:00'),
    ('Service'::text, 3, time '12:00', time '20:00')
  ) as sample(role_title, day_offset, starts_at, ends_at)
  where not exists (
    select 1 from public.shifts existing
    where existing.workspace_id = v_workspace_id
      and existing.assigned_user_id = v_demo_user_id
      and existing.work_date = current_date + sample.day_offset
      and existing.role_title = sample.role_title
      and existing.notes = 'Sample seed record — replace with real schedule data.'
  );

  insert into public.availability (workspace_id, user_id, weekday, preference, note)
  select v_workspace_id, v_demo_user_id, weekdays.weekday, 'available', 'Sample demo availability'
  from generate_series(1, 5) as weekdays(weekday)
  on conflict (workspace_id, user_id, weekday) do update
    set preference = excluded.preference, note = excluded.note;

  insert into public.attendance_records
    (workspace_id, user_id, branch_id, work_date, clock_in, clock_out, break_minutes, note)
  select v_workspace_id, v_demo_user_id, v_branch_id, current_date - 1,
         ((current_date - 1)::timestamp + time '08:00') at time zone 'Asia/Dhaka',
         ((current_date - 1)::timestamp + time '16:15') at time zone 'Asia/Dhaka',
         30, 'Sample seed record — not a real attendance record.'
  where not exists (
    select 1 from public.attendance_records existing
    where existing.workspace_id = v_workspace_id
      and existing.user_id = v_demo_user_id
      and existing.work_date = current_date - 1
      and existing.note = 'Sample seed record — not a real attendance record.'
  );

  insert into public.notification_preferences (workspace_id, user_id)
  values (v_workspace_id, v_demo_user_id)
  on conflict (workspace_id, user_id) do nothing;

  raise notice 'Rotaboard demo seed completed for workspace % and demo user %.', v_workspace_id, v_demo_user_id;
end;
$$;

commit;
