-- =============================================================================
-- ROTABOARD OPTIONAL MULTI-USER DEMO SEED
-- Synthetic café, owner, staff, rosters, attendance, availability and leave.
-- Run ONLY after schema.sql in a dedicated disposable/demo Supabase project.
-- This file does not create Auth credentials; create four demo Auth users first.
-- Never use real staff/customer accounts or personal data in a public demo.
-- =============================================================================

begin;

do $$
declare
  -- Replace all four UUIDs with dedicated demo users created in Supabase Auth.
  v_owner_id   uuid := '00000000-0000-0000-0000-000000000001';
  v_staff_1_id uuid := '00000000-0000-0000-0000-000000000002';
  v_staff_2_id uuid := '00000000-0000-0000-0000-000000000003';
  v_staff_3_id uuid := '00000000-0000-0000-0000-000000000004';
  v_workspace_id uuid;
  v_branch_id uuid;
begin
  if v_owner_id = '00000000-0000-0000-0000-000000000001'
    or v_staff_1_id = '00000000-0000-0000-0000-000000000002'
    or v_staff_2_id = '00000000-0000-0000-0000-000000000003'
    or v_staff_3_id = '00000000-0000-0000-0000-000000000004' then
    raise exception 'Replace all four demo UUID placeholders with real dedicated Auth user UUIDs before running this seed.';
  end if;

  if (select count(*) from auth.users where id = any(array[v_owner_id,v_staff_1_id,v_staff_2_id,v_staff_3_id])) <> 4 then
    raise exception 'All four demo Auth users must exist before running this seed.';
  end if;

  insert into public.profiles (id, full_name, timezone) values
    (v_owner_id, 'Alex Morgan', 'Asia/Dhaka'),
    (v_staff_1_id, 'Jamie Lee', 'Asia/Dhaka'),
    (v_staff_2_id, 'Taylor Reed', 'Asia/Dhaka'),
    (v_staff_3_id, 'Jordan Kim', 'Asia/Dhaka')
  on conflict (id) do update set
    full_name = excluded.full_name,
    timezone = excluded.timezone;

  select id into v_workspace_id
  from public.workspaces
  where created_by = v_owner_id and name = 'Rotaboard Demo Café'
  order by created_at limit 1;

  if v_workspace_id is null then
    insert into public.workspaces (name, timezone, currency_code, industry, week_starts, created_by)
    values ('Rotaboard Demo Café', 'Asia/Dhaka', 'BDT', 'Hospitality', 'Monday', v_owner_id)
    returning id into v_workspace_id;
  end if;

  insert into public.workspace_members (workspace_id,user_id,role,job_title,status) values
    (v_workspace_id,v_owner_id,'owner','Café Owner','active'),
    (v_workspace_id,v_staff_1_id,'staff','Senior Barista','active'),
    (v_workspace_id,v_staff_2_id,'staff','Cashier','active'),
    (v_workspace_id,v_staff_3_id,'staff','Service Associate','active')
  on conflict (workspace_id,user_id) do update set
    role = excluded.role, job_title = excluded.job_title, status = excluded.status;

  select id into v_branch_id from public.branches
  where workspace_id = v_workspace_id and name = 'Main Café' limit 1;
  if v_branch_id is null then
    insert into public.branches (workspace_id,name,address,created_by)
    values (v_workspace_id,'Main Café','Demo location — synthetic data',v_owner_id)
    returning id into v_branch_id;
  end if;

  -- A varied roster for the next seven days, assigned across the three staff.
  insert into public.shifts
    (workspace_id,branch_id,assigned_user_id,role_title,work_date,starts_at,ends_at,location,notes,status,created_by)
  select v_workspace_id,v_branch_id,s.user_id,s.role_title,current_date+s.day_offset,
         s.starts_at,s.ends_at,'Main Café','Synthetic Vibe96 demo roster','published',v_owner_id
  from (values
    (v_staff_1_id,'Senior Barista'::text,1,time '07:00',time '15:00'),
    (v_staff_2_id,'Cashier'::text,1,time '09:00',time '17:00'),
    (v_staff_3_id,'Service Associate'::text,1,time '12:00',time '20:00'),
    (v_staff_1_id,'Senior Barista'::text,2,time '08:00',time '16:00'),
    (v_staff_2_id,'Cashier'::text,2,time '10:00',time '18:00'),
    (v_staff_3_id,'Service Associate'::text,3,time '11:00',time '19:00'),
    (v_staff_1_id,'Senior Barista'::text,4,time '07:00',time '15:00'),
    (v_staff_2_id,'Cashier'::text,4,time '09:00',time '17:00'),
    (v_staff_3_id,'Service Associate'::text,5,time '12:00',time '20:00')
  ) as s(user_id,role_title,day_offset,starts_at,ends_at)
  where not exists (
    select 1 from public.shifts x where x.workspace_id=v_workspace_id
      and x.assigned_user_id=s.user_id and x.work_date=current_date+s.day_offset
      and x.notes='Synthetic Vibe96 demo roster'
  );

  insert into public.availability (workspace_id,user_id,weekday,preference,note)
  select v_workspace_id,m.user_id,d.weekday,'available','Synthetic demo availability'
  from (values (v_staff_1_id),(v_staff_2_id),(v_staff_3_id)) m(user_id)
  cross join generate_series(0,6) d(weekday)
  on conflict (workspace_id,user_id,weekday) do update
    set preference=excluded.preference,note=excluded.note;

  insert into public.attendance_records
    (workspace_id,user_id,branch_id,work_date,clock_in,clock_out,break_minutes,note)
  select v_workspace_id,v_staff_1_id,v_branch_id,current_date-1,
    ((current_date-1)::timestamp+time '07:02') at time zone 'Asia/Dhaka',
    ((current_date-1)::timestamp+time '15:08') at time zone 'Asia/Dhaka',
    30,'Synthetic Vibe96 demo attendance'
  where not exists (select 1 from public.attendance_records x
    where x.workspace_id=v_workspace_id and x.user_id=v_staff_1_id
      and x.work_date=current_date-1 and x.note='Synthetic Vibe96 demo attendance');

  insert into public.leave_requests (workspace_id,user_id,leave_type,start_date,end_date,reason,status)
  select v_workspace_id,v_staff_2_id,'Annual leave',current_date+8,current_date+9,
    'Planned personal time — synthetic demo request','pending'
  where not exists (select 1 from public.leave_requests x
    where x.workspace_id=v_workspace_id and x.user_id=v_staff_2_id
      and x.reason='Planned personal time — synthetic demo request');

  insert into public.leave_requests (workspace_id,user_id,leave_type,start_date,end_date,reason,status,decided_by,decided_at)
  select v_workspace_id,v_staff_3_id,'Personal leave',current_date-7,current_date-7,
    'Personal appointment — synthetic demo record','approved',v_owner_id,now()
  where not exists (select 1 from public.leave_requests x
    where x.workspace_id=v_workspace_id and x.user_id=v_staff_3_id
      and x.reason='Personal appointment — synthetic demo record');

  insert into public.notification_preferences (workspace_id,user_id)
  values (v_workspace_id,v_owner_id),(v_workspace_id,v_staff_1_id),
         (v_workspace_id,v_staff_2_id),(v_workspace_id,v_staff_3_id)
  on conflict (workspace_id,user_id) do nothing;

  raise notice 'Rotaboard synthetic demo data seeded. Workspace: %, owner: %, staff: 3.',
    v_workspace_id,v_owner_id;
end;
$$;

commit;
