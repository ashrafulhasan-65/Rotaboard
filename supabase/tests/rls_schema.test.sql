-- PostgreSQL/pgTAP structural and privilege checks for Rotaboard.
-- Run after database/schema.sql with: supabase test db
begin;
select plan(13);

select is(
  (select count(*)::int
   from pg_tables
   where schemaname='public'
     and tablename in (
       'profiles','workspaces','workspace_members','workspace_invites','branches','shifts',
       'shift_requests','notifications','availability','attendance_records','leave_requests',
       'weekly_schedule_publications','member_pay_rates','notification_preferences',
       'integration_connections','audit_logs','tasks'
     )),
  17,
  'all 17 documented Rotaboard tables exist'
);

select is(
  (select count(*)::int
   from pg_tables
   where schemaname='public'
     and tablename in (
       'profiles','workspaces','workspace_members','workspace_invites','branches','shifts',
       'shift_requests','notifications','availability','attendance_records','leave_requests',
       'weekly_schedule_publications','member_pay_rates','notification_preferences',
       'integration_connections','audit_logs','tasks'
     ) and rowsecurity),
  17,
  'RLS is enabled on every Rotaboard table'
);

select ok(
  not exists (
    select 1 from pg_policies
    where schemaname='public'
      and (roles && ARRAY['anon','public']::name[])
  ),
  'no application RLS policy grants anonymous or PUBLIC access'
);

select ok(
  has_table_privilege('authenticated','public.tasks','SELECT')
  and not has_table_privilege('authenticated','public.tasks','INSERT')
  and not has_table_privilege('authenticated','public.tasks','UPDATE')
  and to_regprocedure('public.create_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text)') is not null
  and to_regprocedure('public.update_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text,text)') is not null
  and to_regprocedure('public.update_my_task_status(uuid,text)') is not null
  and has_function_privilege('authenticated','public.create_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text)','EXECUTE')
  and has_function_privilege('authenticated','public.update_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text,text)','EXECUTE')
  and has_function_privilege('authenticated','public.update_my_task_status(uuid,text)','EXECUTE')
  and not has_function_privilege('anon','public.create_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text)','EXECUTE')
  and not has_function_privilege('anon','public.update_workspace_task(uuid,text,text,uuid,uuid,timestamptz,text,text)','EXECUTE')
  and not has_function_privilege('anon','public.update_my_task_status(uuid,text)','EXECUTE'),
  'task data is read-only to clients and mutations use authenticated RPCs'
);


select ok(
  not exists (
    select 1 from information_schema.role_table_grants
    where table_schema='public' and grantee='authenticated'
      and privilege_type in ('INSERT','UPDATE','TRUNCATE','REFERENCES','TRIGGER')
  ),
  'authenticated has no broad table-level write or administrative grants'
);

select ok(
  not exists (
    select 1 from information_schema.role_table_grants
    where table_schema='public' and grantee='anon'
  ),
  'anonymous role has no direct table privileges in the application schema'
);

select ok(
  not exists (
    select 1 from information_schema.role_table_grants
    where table_schema='public' and grantee='authenticated' and privilege_type='DELETE'
      and table_name not in ('branches','shifts','availability','workspace_members')
  ),
  'authenticated DELETE grants are limited to the four manager/self-scoped tables'
);

select ok(
  not exists (
    select 1 from pg_policies
    where schemaname='public'
      and (
        lower(trim(both '() ' from coalesce(qual,''))) = 'true'
        or lower(trim(both '() ' from coalesce(with_check,''))) = 'true'
      )
  ),
  'no application policy uses an unconditional true predicate'
);

select ok(
  not exists (
    select 1 from pg_policies
    where schemaname='public' and cmd='UPDATE' and with_check is null
  ),
  'every UPDATE policy constrains both the existing and resulting row'
);

select ok(
  not exists (
    select 1
    from pg_constraint c
    where c.contype='f' and c.connamespace='public'::regnamespace
      and not exists (
        select 1 from pg_index i
        where i.indrelid=c.conrelid and i.indisvalid and i.indisready
          and (i.indkey::smallint[]) @> (c.conkey::smallint[])
      )
  ),
  'every foreign key has a supporting leading-column index'
);

select ok(
  not exists (
    select 1
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname in ('public','private')
      and p.prosecdef
      and not coalesce(p.proconfig, ARRAY[]::text[]) @> ARRAY['search_path=""']::text[]
  ),
  'every application SECURITY DEFINER function pins an empty search_path'
);

select ok(
  to_regprocedure('private.is_workspace_member(uuid)') is not null
  and to_regprocedure('private.is_workspace_manager(uuid)') is not null
  and has_schema_privilege('authenticated','private','USAGE')
  and has_function_privilege('authenticated','private.is_workspace_member(uuid)','EXECUTE')
  and has_function_privilege('authenticated','private.is_workspace_manager(uuid)','EXECUTE')
  and not has_function_privilege('anon','private.is_workspace_member(uuid)','EXECUTE')
  and not has_function_privilege('anon','private.is_workspace_manager(uuid)','EXECUTE'),
  'private membership helpers exist and have narrowly scoped grants'
);

select ok(
  not has_function_privilege('anon','public.create_workspace(text,text,text)','EXECUTE')
  and not has_function_privilege('anon','public.create_workspace_invite(uuid,text,text,text)','EXECUTE')
  and not has_function_privilege('anon','public.accept_workspace_invite(text)','EXECUTE')
  and not has_function_privilege('anon','public.claim_shift_request(uuid)','EXECUTE')
  and not has_function_privilege('anon','public.decide_shift_request(uuid,boolean,text)','EXECUTE')
  and not has_function_privilege('anon','public.cancel_shift_request(uuid)','EXECUTE')
  and not has_function_privilege('anon','public.clock_in(uuid,uuid,uuid,text)','EXECUTE')
  and not has_function_privilege('anon','public.clock_out(uuid)','EXECUTE')
  and not has_function_privilege('anon','public.decide_leave_request(uuid,boolean,text)','EXECUTE')
  and not has_function_privilege('anon','public.cancel_leave_request(uuid)','EXECUTE')
  and not has_function_privilege('anon','public.publish_week(uuid,date)','EXECUTE'),
  'authenticated business RPCs are not executable by anonymous users'
);

select * from finish();
rollback;
