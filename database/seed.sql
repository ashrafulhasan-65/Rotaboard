-- =============================================================================
-- ROTABOARD OPTIONAL TWO-USER MANAGER/STAFF DEMO SEED
-- Synthetic café, one manager, one staff member, shifts, attendance and leave.
-- Run ONLY after schema.sql in a dedicated disposable/demo Supabase project.
-- This file does not create Auth credentials; create two demo Auth users first.
-- =============================================================================

begin;

do $$
declare
  -- Replace both UUIDs with dedicated demo users created in Supabase Auth.
  v_manager_id uuid := '00000000-0000-0000-0000-000000000001';
  v_staff_id   uuid := '00000000-0000-0000-0000-000000000002';
  v_workspace_id uuid;
  v_branch_id uuid;
begin
  if v_manager_id = '00000000-0000-0000-0000-000000000001'
    or v_staff_id = '00000000-0000-0000-0000-000000000002' then
    raise exception 'Replace both demo UUID placeholders with real dedicated Auth user UUIDs before running this seed.';
  end if;

  if v_manager_id = v_staff_id
    or (select count(*) from auth.users where id = any(array[v_manager_id,v_staff_id])) <> 2 then
    raise exception 'Two distinct demo Auth users must exist before running this seed.';
  end if;

  insert into public.profiles (id, full_name, timezone) values
    (v_manager_id, 'Alex Morgan', 'Asia/Dhaka'),
    (v_staff_id, 'Jamie Lee', 'Asia/Dhaka')
  on conflict (id) do update set
    full_name = excluded.full_name,
    timezone = excluded.timezone;

  select id into v_workspace_id
  from public.workspaces
  where created_by = v_manager_id and name = 'Rotaboard Demo Café'
  order by created_at limit 1;

  if v_workspace_id is null then
    insert into public.workspaces (name, timezone, currency_code, industry, week_starts, created_by)
    values ('Rotaboard Demo Café', 'Asia/Dhaka', 'BDT', 'Hospitality', 'Monday', v_manager_id)
    returning id into v_workspace_id;
  end if;

  insert into public.workspace_members (workspace_id,user_id,role,job_title,status) values
    (v_workspace_id,v_manager_id,'manager','Café Manager','active'),
    (v_workspace_id,v_staff_id,'staff','Barista','active')
  on conflict (workspace_id,user_id) do update set
    role = excluded.role, job_title = excluded.job_title, status = excluded.status;

  select id into v_branch_id from public.branches
  where workspace_id = v_workspace_id and name = 'Main Café' limit 1;
  if v_branch_id is null then
    insert into public.branches (workspace_id,name,address,created_by)
    values (v_workspace_id,'Main Café','Demo location — synthetic data',v_manager_id)
    returning id into v_branch_id;
  end if;

  insert into public.shifts
    (workspace_id,branch_id,assigned_user_id,role_title,work_date,starts_at,ends_at,location,notes,status,created_by)
  select v_workspace_id,v_branch_id,v_staff_id,'Barista',current_date+d.day_offset,
         time '08:00',time '16:00','Main Café','Synthetic two-user demo roster','published',v_manager_id
  from (values (1),(2),(4),(6)) d(day_offset)
  where not exists (
    select 1 from public.shifts x where x.workspace_id=v_workspace_id
      and x.assigned_user_id=v_staff_id and x.work_date=current_date+d.day_offset
      and x.notes='Synthetic two-user demo roster'
  );

  insert into public.availability (workspace_id,user_id,weekday,preference,note)
  select v_workspace_id,v_staff_id,d.weekday,'available','Synthetic demo availability'
  from generate_series(0,6) d(weekday)
  on conflict (workspace_id,user_id,weekday) do update
    set preference=excluded.preference,note=excluded.note;

  insert into public.attendance_records
    (workspace_id,user_id,branch_id,work_date,clock_in,clock_out,break_minutes,note)
  select v_workspace_id,v_staff_id,v_branch_id,current_date-1,
    ((current_date-1)::timestamp+time '08:02') at time zone 'Asia/Dhaka',
    ((current_date-1)::timestamp+time '16:08') at time zone 'Asia/Dhaka',
    30,'Synthetic two-user demo attendance'
  where not exists (select 1 from public.attendance_records x
    where x.workspace_id=v_workspace_id and x.user_id=v_staff_id
      and x.work_date=current_date-1 and x.note='Synthetic two-user demo attendance');

  insert into public.leave_requests (workspace_id,user_id,leave_type,start_date,end_date,reason,status)
  select v_workspace_id,v_staff_id,'Annual leave',current_date+8,current_date+9,
    'Planned personal time — synthetic demo request','pending'
  where not exists (select 1 from public.leave_requests x
    where x.workspace_id=v_workspace_id and x.user_id=v_staff_id
      and x.reason='Planned personal time — synthetic demo request');

  insert into public.notification_preferences (workspace_id,user_id)
  values (v_workspace_id,v_manager_id),(v_workspace_id,v_staff_id)
  on conflict (workspace_id,user_id) do nothing;

  raise notice 'Rotaboard two-user demo data seeded. Workspace: %, manager: %, staff: %.',
    v_workspace_id,v_manager_id,v_staff_id;
end;
$$;

commit;
