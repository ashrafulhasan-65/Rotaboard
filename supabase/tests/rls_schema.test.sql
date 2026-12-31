-- PostgreSQL/pgTAP structural and privilege checks for Rotaboard.
-- Run after database/schema.sql with: supabase test db
begin;
select plan(18);

select is(
  (select count(*)::int
   from pg_tables
   where schemaname='public'
     and tablename in (
       'profiles','workspaces','workspace_members','workspace_invites','branches','shifts',
       'shift_requests','notifications','availability','attendance_records','leave_requests',
       'weekly_schedule_publications','member_pay_rates','notification_preferences',
       'integration_connections','audit_logs','tasks','inventory_items','inventory_stock_movements'
     )),
  19,
  'all 19 documented Rotaboard tables exist'
);

select is(
  (select count(*)::int
   from pg_tables
   where schemaname='public'
     and tablename in (
       'profiles','workspaces','workspace_members','workspace_invites','branches','shifts',
       'shift_requests','notifications','availability','attendance_records','leave_requests',
       'weekly_schedule_publications','member_pay_rates','notification_preferences',
       'integration_connections','audit_logs','tasks','inventory_items','inventory_stock_movements'
     ) and rowsecurity),
  19,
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


select ok(
  has_table_privilege('authenticated','public.inventory_items','SELECT')
  and has_table_privilege('authenticated','public.inventory_stock_movements','SELECT')
  and not has_table_privilege('authenticated','public.inventory_stock_movements','INSERT')
  and not has_table_privilege('authenticated','public.inventory_stock_movements','UPDATE')
  and not has_table_privilege('authenticated','public.inventory_stock_movements','DELETE')
  and has_column_privilege('authenticated','public.inventory_items','sku','INSERT')
  and has_column_privilege('authenticated','public.inventory_items','is_active','UPDATE'),
  'inventory catalog is readable, manager writes are column-scoped, and the stock ledger is append-only'
);

select ok(
  to_regprocedure('public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text)') is not null
  and to_regprocedure('public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text)') is not null
  and has_function_privilege('authenticated','public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text)','EXECUTE')
  and has_function_privilege('authenticated','public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text)','EXECUTE')
  and not has_function_privilege('anon','public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text)','EXECUTE')
  and not has_function_privilege('anon','public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text)','EXECUTE')
  and (select prosecdef from pg_proc where oid='public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text)'::regprocedure)
  and (select prosecdef from pg_proc where oid='public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text)'::regprocedure),
  'inventory movements use manager-guarded SECURITY DEFINER RPCs, not direct client writes'
);

select ok(
  exists(select 1 from pg_indexes where schemaname='public' and indexname='inventory_items_workspace_sku_uidx')
  and exists(select 1 from pg_indexes where schemaname='public' and indexname='inventory_movements_workspace_item_branch_idx')
  and exists(select 1 from pg_indexes where schemaname='public' and indexname='inventory_stock_movements_branch_id_idx'),
  'inventory SKU and stock ledger query indexes exist'
);

select ok(
  exists(select 1 from pg_policies where schemaname='public' and tablename='inventory_items' and policyname='inventory_items_read_members' and cmd='SELECT')
  and exists(select 1 from pg_policies where schemaname='public' and tablename='inventory_items' and policyname='inventory_items_insert_managers' and cmd='INSERT')
  and exists(select 1 from pg_policies where schemaname='public' and tablename='inventory_stock_movements' and policyname='inventory_movements_read_members' and cmd='SELECT')
  and exists(select 1 from pg_policies where schemaname='public' and tablename='inventory_stock_movements' and policyname='inventory_movements_insert_managers' and cmd='INSERT'),
  'inventory tables have member-read and manager-write RLS policies'
);


select ok(
  exists(
    select 1 from pg_class c
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='inventory_stock_balances'
      and c.relkind='v' and coalesce(c.reloptions,ARRAY[]::text[]) @> ARRAY['security_invoker=true']
  )
  and has_table_privilege('authenticated','public.inventory_stock_balances','SELECT')
  and not has_table_privilege('anon','public.inventory_stock_balances','SELECT'),
  'lifetime stock balance view runs with caller RLS and is not exposed to anonymous users'
);

select * from finish();
rollback;
