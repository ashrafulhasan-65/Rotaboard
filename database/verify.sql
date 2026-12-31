-- Read-only installation verification for a fresh Rotaboard project.
-- Run after database/schema.sql. No data is changed.

with expected_tables(name) as (
  values
    ('profiles'), ('workspaces'), ('workspace_members'), ('workspace_invites'),
    ('branches'), ('shifts'), ('shift_requests'), ('notifications'),
    ('availability'), ('attendance_records'), ('leave_requests'),
    ('weekly_schedule_publications'), ('member_pay_rates'),
    ('notification_preferences'), ('integration_connections'), ('audit_logs'), ('tasks'),
    ('inventory_items'), ('inventory_stock_movements')
)
select e.name as expected_table,
       (t.tablename is not null) as exists,
       coalesce(t.rowsecurity, false) as rls_enabled
from expected_tables e
left join pg_tables t on t.schemaname='public' and t.tablename=e.name
order by e.name;

select count(*) filter (where rowsecurity)::int as rls_enabled_tables,
       count(*)::int as public_tables
from pg_tables where schemaname='public';

select count(*)::int as authenticated_policies
from pg_policies where schemaname='public' and 'authenticated'=any(roles);

select p.proname,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_execute,
       p.prosecdef as security_definer
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public'
  and p.proname in (
    'create_workspace','create_workspace_invite','accept_workspace_invite',
    'claim_shift_request','decide_shift_request','cancel_shift_request',
    'clock_in','clock_out','decide_leave_request','cancel_leave_request','publish_week',
    'record_inventory_movement','transfer_inventory_stock'
  )
order by p.proname;

select count(*)::int as foreign_key_constraints,
       count(*) filter (where exists (
         select 1 from pg_index i
         where i.indrelid=c.conrelid and i.indisvalid and i.indisready
           and i.indkey::smallint[] @> c.conkey::smallint[]
       ))::int as foreign_keys_with_supporting_index
from pg_constraint c
where c.contype='f' and c.connamespace='public'::regnamespace;

select n.nspname as helper_schema,
       p.proname as helper_function,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='private' and p.proname in ('is_workspace_member','is_workspace_manager')
order by p.proname;


-- Review effective table-level grants. Authenticated writes should be
-- column-scoped only; there should be no broad INSERT/UPDATE/TRUNCATE grants.
select grantee, table_name, privilege_type, is_grantable
from information_schema.role_table_grants
where table_schema='public' and grantee in ('anon','authenticated')
order by grantee, table_name, privilege_type;

-- Review the intentional column-level API writes separately.
select grantee, table_name, column_name, privilege_type, is_grantable
from information_schema.role_column_grants
where table_schema='public' and grantee='authenticated'
order by table_name, column_name, privilege_type;


-- Inventory verification: view must respect the caller's RLS policies.
select c.relname as view_name,
       coalesce(c.reloptions, array[]::text[]) @> array['security_invoker=true'] as security_invoker,
       has_table_privilege('authenticated','public.inventory_stock_balances','SELECT') as authenticated_can_read,
       has_table_privilege('anon','public.inventory_stock_balances','SELECT') as anon_can_read
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='inventory_stock_balances' and c.relkind='v';

-- Inventory ledger privileges: SELECT only for authenticated members, no direct writes.
select
  has_table_privilege('authenticated','public.inventory_stock_movements','SELECT') as authenticated_can_read,
  has_table_privilege('authenticated','public.inventory_stock_movements','INSERT') as authenticated_can_insert,
  has_table_privilege('authenticated','public.inventory_stock_movements','UPDATE') as authenticated_can_update,
  has_table_privilege('authenticated','public.inventory_stock_movements','DELETE') as authenticated_can_delete,
  has_function_privilege('authenticated','public.record_inventory_movement(uuid,uuid,uuid,text,numeric,text)','EXECUTE') as can_record_movement,
  has_function_privilege('authenticated','public.transfer_inventory_stock(uuid,uuid,uuid,uuid,numeric,text)','EXECUTE') as can_transfer_stock;
