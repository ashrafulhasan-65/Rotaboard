import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, '..');
const projectRoot = path.resolve(webRoot, '..');
const html = fs.readFileSync(path.join(webRoot, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(webRoot, 'assets', 'styles.css'), 'utf8');
const jsDir = path.join(webRoot, 'assets', 'js');
const app = fs.readFileSync(path.join(jsDir, 'app.js'), 'utf8');
const configLoader = fs.readFileSync(path.join(jsDir, 'config-loader.js'), 'utf8');
const intro = fs.readFileSync(path.join(jsDir, 'overview-intro.js'), 'utf8');
const schema = fs.readFileSync(path.join(projectRoot, 'database', 'schema.sql'), 'utf8');
const configExample = fs.readFileSync(path.join(webRoot, 'config.example.js'), 'utf8');
const read = (relative) => fs.readFileSync(path.join(projectRoot, relative), 'utf8');
const expectedTables = [
  'profiles','workspaces','workspace_members','workspace_invites','branches','shifts',
  'shift_requests','notifications','availability','attendance_records','leave_requests',
  'weekly_schedule_publications','member_pay_rates','notification_preferences',
  'integration_connections','audit_logs','tasks','inventory_items','inventory_stock_movements'
];

const applicationScripts = [
  ['assets/js/config-loader.js', configLoader],
  ['assets/js/app.js', app],
  ['assets/js/overview-intro.js', intro]
];

test('application shell is small, semantic and references all runtime modules', () => {
  assert.ok(html.includes('<title>Rotaboard'));
  assert.ok(html.includes('name="viewport"'));
  assert.ok(html.includes('assets/styles.css'));
  for (const [relative] of applicationScripts) {
    assert.ok(html.includes(relative), `${relative} must be loaded by index.html`);
    assert.ok(fs.existsSync(path.join(webRoot, relative)), `${relative} must exist`);
  }
  assert.ok(html.length < 10000, 'HTML shell should not contain the full CSS/JS application');
  assert.doesNotMatch(html, /<style[\s>]/i);
});

test('all authored browser JavaScript parses', () => {
  for (const [name, source] of applicationScripts) {
    assert.doesNotThrow(() => new vm.Script(source, {filename:name}), `${name} must parse`);
  }
});

test('Supabase browser client is exact-version pinned and SRI protected', () => {
  const script = html.match(/<script[^>]+supabase-js@2\.120\.0[^>]*><\/script>/i)?.[0];
  assert.ok(script, 'exact Supabase JS 2.120.0 CDN URL must be present');
  assert.match(script, /integrity="sha384-[A-Za-z0-9+/=]+"/);
  assert.match(script, /crossorigin="anonymous"/i);
  assert.match(read('HowToSetup.md'), /2\.120\.0/);
});

test('exactly one placeholder config template is shipped', () => {
  assert.ok(fs.existsSync(path.join(webRoot, 'config.example.js')));
  assert.ok(!fs.existsSync(path.join(webRoot, 'config.js')));
  assert.ok(!fs.existsSync(path.join(webRoot, 'rotaboard-config.js')), 'personal Supabase config must not be shipped');
  assert.match(configLoader, /configScript\.src\s*=\s*['"]\.\/config\.js['"]/);
  assert.match(configLoader, /copy config\.example\.js to config\.js/i);
  assert.match(configExample, /YOUR_SUPABASE_URL/);
  assert.match(configExample, /YOUR_SUPABASE_ANON_KEY/);
  assert.doesNotMatch(configExample, /https:\/\/[a-z0-9-]+\.supabase\.co/i);
  assert.doesNotMatch(configExample, /sb_publishable_[A-Za-z0-9_-]{12,}/);
  const files = fs.readdirSync(webRoot, {recursive:true}).map(String);
  assert.equal(files.filter(name => /config\.example|\.env\.example/i.test(name)).length, 1);
});

test('no real Supabase or service-role credentials are present in shipped source/docs', () => {
  const scanFiles = [
    'README.md','HowToSetup.md','CLAUDE.md','LICENSE-NOTE.md',
    'Web App/index.html','Web App/config.example.js','Web App/assets/js/config-loader.js',
    'Web App/assets/js/app.js','database/schema.sql','database/seed.sql','database/upgrade_inventory.sql'
  ];
  for (const file of scanFiles) {
    const value = read(file);
    assert.doesNotMatch(value, /https:\/\/[a-z0-9-]+\.supabase\.co/i, `${file} contains a live project URL`);
    assert.doesNotMatch(value, /sb_secret_[A-Za-z0-9_-]{12,}|service_role.{0,40}[A-Za-z0-9_-]{20,}/i, `${file} may contain a privileged key`);
  }
});

test('all local HTML and CSS dependencies resolve', () => {
  for (const match of html.matchAll(/(?:src|href)="\.\/([^\"]+)"/g)) {
    const ref = match[1];
    if (/^(https?:|data:)/i.test(ref)) continue;
    assert.ok(fs.existsSync(path.join(webRoot, ref)), `Missing local HTML reference: ${ref}`);
  }
  for (const match of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    const ref = match[1].trim();
    if (/^(https?:|data:|#)/i.test(ref)) continue;
    assert.ok(fs.existsSync(path.join(webRoot, 'assets', ref)), `Missing CSS asset: ${ref}`);
  }
  assert.ok(fs.existsSync(path.join(webRoot, 'assets', 'cafe-atmosphere.webp')));
});

test('schema creates all 19 documented application tables', () => {
  const created = [...schema.matchAll(/create table if not exists public\.([a-z_]+)/gi)].map(m => m[1]);
  assert.deepEqual(created.sort(), [...expectedTables].sort());
});

test('RLS is enabled on every application table', () => {
  for (const table of expectedTables) {
    assert.match(schema, new RegExp(`alter table public\\.${table} enable row level security`, 'i'), `${table} must enable RLS`);
  }
});

test('every application table has explicit authenticated policies', () => {
  const policies = schema.match(/create policy[\s\S]*?;/gi) || [];
  for (const table of expectedTables) {
    assert.ok(policies.some(policy => new RegExp(`on public\\.${table}\\b`, 'i').test(policy)), `${table} must have a policy`);
  }
  for (const policy of policies) {
    assert.match(policy, /\bto\s+authenticated\b/i);
    assert.doesNotMatch(policy, /\busing\s*\(\s*true\s*\)/i);
    assert.doesNotMatch(policy, /\bwith\s+check\s*\(\s*true\s*\)/i);
  }
});

test('every UPDATE policy constrains both old and new row states', () => {
  const policies = schema.match(/create policy[\s\S]*?;/gi) || [];
  for (const policy of policies.filter(value => /\bfor\s+update\b/i.test(value))) {
    assert.match(policy, /\busing\s*\(/i, policy);
    assert.match(policy, /\bwith\s+check\s*\(/i, policy);
  }
});

test('membership/manager helpers are in a non-exposed private schema', () => {
  assert.match(schema, /create schema if not exists private/i);
  assert.match(schema, /create or replace function private\.is_workspace_member/i);
  assert.match(schema, /create or replace function private\.is_workspace_manager/i);
  assert.doesNotMatch(schema, /create or replace function public\.is_workspace_(member|manager)/i);
  assert.doesNotMatch(schema, /public\.is_workspace_(member|manager)\s*\(/i);
  assert.match(schema, /grant usage on schema private to authenticated/i);
  assert.match(schema, /grant execute on function private\.is_workspace_member\(uuid\) to authenticated/i);
  assert.match(schema, /grant execute on function private\.is_workspace_manager\(uuid\) to authenticated/i);
});

test('every SECURITY DEFINER function has an empty pinned search_path', () => {
  const functions = schema.match(/create or replace function[\s\S]*?\$\$;/gi) || [];
  const definers = functions.filter(fn => /\bsecurity\s+definer\b/i.test(fn));
  assert.ok(definers.length >= 10, 'expected the protected RPC and trigger functions');
  for (const fn of definers) assert.match(fn, /set\s+search_path\s*=\s*''/i, fn.slice(0,180));
});

test('no stale function revoke points to a function absent from the archive', () => {
  assert.doesNotMatch(schema, /rls_auto_enable/i);
  const names = new Set((schema.match(/create or replace function\s+([\w.]+)/gi) || []).map(value => value.match(/function\s+([\w.]+)/i)[1].toLowerCase()));
  const revokes = [...schema.matchAll(/revoke\s+all\s+on\s+function\s+([\w.]+)/gi)].map(m => m[1].toLowerCase());
  for (const name of revokes) assert.ok(names.has(name), `REVOKE references missing function ${name}`);
});

test('self-owned insert grants omit owner/actor identifiers', () => {
  const expected = [
    ['branches','workspace_id, name, address'],
    ['shifts','workspace_id, branch_id, assigned_user_id, role_title, work_date, starts_at, ends_at, location, notes, status'],
    ['shift_requests','workspace_id, shift_id, request_type, requested_shift_id, note'],
    ['leave_requests','workspace_id, leave_type, start_date, end_date, reason'],
    ['availability','workspace_id, weekday, preference, note'],
    ['notification_preferences','workspace_id, schedule_updates, request_updates, shift_reminders, weekly_summary, email_enabled, push_enabled']
  ];
  for (const [table, columns] of expected) {
    assert.match(schema, new RegExp(`grant insert \\(${columns.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}\\) on public\\.${table} to authenticated`, 'i'), table);
  }
  assert.match(schema, /default auth\.uid\(\).*references auth\.users/i);
  assert.match(schema, /new\.updated_by\s*:=\s*auth\.uid\(\)/i);
  assert.doesNotMatch(app, /updated_by\s*:\s*rbUserId\(\)/i);
  assert.doesNotMatch(app, /requester_id\s*:/i);
  assert.doesNotMatch(app, /created_by\s*:/i);
});

test('default Supabase table grants are revoked before least-privilege grants', () => {
  assert.match(schema, /revoke all privileges on all tables in schema public from anon, authenticated, public/i);
  assert.match(schema, /revoke all privileges on all sequences in schema public from anon, authenticated, public/i);
  assert.match(schema, /alter default privileges in schema public revoke all on tables from anon, authenticated, public/i);
  assert.match(schema, /alter default privileges in schema public revoke all on sequences from anon, authenticated, public/i);
  assert.match(schema, /grant insert \(workspace_id, name, address\) on public\.branches to authenticated/i);
  assert.match(schema, /grant update \(name, address, is_active\) on public\.branches to authenticated/i);
  const pgtap = read('supabase/tests/rls_schema.test.sql');
  assert.match(pgtap, /authenticated has no broad table-level write or administrative grants/i);
  assert.match(pgtap, /anonymous role has no direct table privileges/i);
  assert.match(pgtap, /DELETE grants are limited to the four manager\/self-scoped tables/i);
  assert.match(read('database/verify.sql'), /role_column_grants/i);
});

test('foreign keys have supporting indexes for common lookup columns', () => {
  for (const [table,column] of [
    ['attendance_records','branch_id'],['attendance_records','shift_id'],['audit_logs','actor_id'],
    ['availability','user_id'],['branches','created_by'],['integration_connections','connected_by'],
    ['leave_requests','decided_by'],['leave_requests','user_id'],['member_pay_rates','updated_by'],
    ['member_pay_rates','user_id'],['notification_preferences','user_id'],['notifications','workspace_id'],
    ['shift_requests','claimant_id'],['shift_requests','decided_by'],['shift_requests','requested_shift_id'],
    ['shift_requests','requester_id'],['shift_requests','shift_id'],['shifts','branch_id'],['shifts','created_by'],
    ['weekly_schedule_publications','published_by'],['workspace_invites','created_by'],['workspaces','created_by'],
    ['inventory_items','created_by'],['inventory_stock_movements','item_id'],['inventory_stock_movements','branch_id'],['inventory_stock_movements','created_by']
  ]) {
    assert.match(schema, new RegExp(`create index if not exists ${table}_${column}_idx\\s+on public\\.${table}\\s*\\(\\s*${column}(?:\\s*,[^)]*)?\\s*\\)`, 'i'), `${table}.${column}`);
  }
});

test('Task Operations includes a safe additive upgrade from the 16-table baseline', () => {
  const upgrade = read('database/upgrade_tasks.sql');
  assert.match(upgrade, /additive upgrade/i);
  assert.match(upgrade, /create table if not exists public\.tasks/i);
  assert.match(upgrade, /alter table public\.tasks enable row level security/i);
  assert.match(upgrade, /create policy tasks_read_assigned_or_managers/i);
  assert.match(upgrade, /create policy tasks_insert_managers/i);
  assert.match(upgrade, /create or replace function public\.create_workspace_task/i);
  assert.match(upgrade, /create or replace function public\.update_workspace_task/i);
  assert.match(upgrade, /create or replace function public\.update_my_task_status/i);
  assert.equal((upgrade.match(/security invoker/gi) || []).length, 3);
  assert.match(upgrade, /revoke delete on public\.tasks from authenticated/i);
  assert.doesNotMatch(upgrade, /revoke all privileges on all tables in schema public/i);
});

test('Inventory upgrade is additive and uses guarded ledger writes', () => {
  const upgrade = read('database/upgrade_inventory.sql');
  assert.match(upgrade, /create table if not exists public\.inventory_items/i);
  assert.match(upgrade, /create table if not exists public\.inventory_stock_movements/i);
  assert.match(upgrade, /security_invoker=true/i);
  assert.match(upgrade, /create or replace function public\.record_inventory_movement/i);
  assert.match(upgrade, /create or replace function public\.transfer_inventory_stock/i);
  assert.match(upgrade, /revoke insert, update, delete on public\.inventory_stock_movements/i);
  assert.match(upgrade, /advisory/i);
  assert.doesNotMatch(upgrade, /revoke all privileges on all tables in schema public/i);
});

test('Task Operations includes a safe additive upgrade from the 16-table baseline', () => {
  const upgrade = read('database/upgrade_tasks.sql');
  assert.match(upgrade, /additive upgrade/i);
  assert.match(upgrade, /create table if not exists public\.tasks/i);
  assert.match(upgrade, /alter table public\.tasks enable row level security/i);
  assert.match(upgrade, /create policy tasks_read_assigned_or_managers/i);
  assert.match(upgrade, /create policy tasks_insert_managers/i);
  assert.match(upgrade, /create or replace function public\.create_workspace_task/i);
  assert.match(upgrade, /create or replace function public\.update_workspace_task/i);
  assert.match(upgrade, /create or replace function public\.update_my_task_status/i);
  assert.equal((upgrade.match(/security invoker/gi) || []).length, 3);
  assert.match(upgrade, /revoke delete on public\.tasks from authenticated/i);
  assert.doesNotMatch(upgrade, /revoke all privileges on all tables in schema public/i);
});

test('role checks are present in frontend write paths as well as database policies', () => {
  assert.match(app, /async function rbSaveShift\(data\)\s*\{\s*rbNeedCloud\(\);\s*if\s*\(!isManager\(\)\)/);
  assert.match(app, /if \(id === 'branchForm'\)\s*\{\s*rbNeedCloud\(\);\s*if\s*\(!isManager\(\)\)/);
  assert.match(app, /if \(id === 'workspaceForm'\)\s*\{\s*rbNeedCloud\(\);\s*if\s*\(!isManager\(\)\)/);
  assert.match(app, /if \(id === 'staffEditForm'\)\s*\{\s*rbNeedCloud\(\);\s*if\s*\(!isManager\(\)\)/);
  assert.match(app, /action === 'remove-staff' \|\| action === 'restore-staff'[\s\S]{0,180}if \(!isManager\(\)\)/);
  assert.match(app, /action === 'leave-approve' \|\| action === 'leave-decline'[\s\S]{0,120}if \(!isManager\(\)\)/);
});

test('setup documentation provides two targets, Auth, branding and secret-key guidance', () => {
  const setup = read('HowToSetup.md');
  assert.match(setup, /Install target A/i);
  assert.match(setup, /Install target B/i);
  assert.match(setup, /Create the first owner account/i);
  assert.match(setup, /Change branding/i);
  assert.match(setup, /Redirect URLs/i);
  assert.match(setup, /Never put.*secret key/i);
  assert.match(setup, /config\.example\.js/);
});

test('README includes seven implemented feature groups and five real screenshots', () => {
  const readme = read('README.md');
  assert.match(readme, /Seven implemented differentiating features/i);
  const featureSection = readme.split('## Seven implemented differentiating features')[1]?.split('\n## ')[0] || '';
  const numbered = [...featureSection.matchAll(/^\d+\. \*\*/gm)];
  assert.equal(numbered.length, 7);
  const shots = [...readme.matchAll(/docs\/screenshots\/[\w-]+\.webp/g)];
  assert.equal(new Set(shots.map(x => x[0])).size, 5);
  for (const shot of shots) assert.ok(fs.existsSync(path.join(projectRoot, shot[0])));
});

test('seed data requires a dedicated Auth user UUID and creates synthetic demo records only', () => {
  const seed = read('database/seed.sql');
  assert.match(seed, /v_demo_user_id uuid := '00000000-0000-0000-0000-000000000000'/);
  assert.match(seed, /not exists \(select 1 from auth\.users where id = v_demo_user_id\)/i);
  assert.match(seed, /dedicated, non-personal demo Auth user/i);
  assert.match(seed, /Sample seed record/i);
});


function functionDefinition(functionName) {
  const start = schema.search(new RegExp(`create or replace function public\\.${functionName}\\b`, 'i'));
  assert.ok(start >= 0, `Missing public RPC ${functionName}`);
  const tail = schema.slice(start);
  const asMatch = tail.match(/\bas\s+(\$[A-Za-z_]*\$)/i);
  assert.ok(asMatch, `Could not find dollar-quote delimiter for ${functionName}`);
  const delimiter = asMatch[1];
  const bodyStart = tail.indexOf(delimiter, asMatch.index + asMatch[0].length - delimiter.length) + delimiter.length;
  const bodyEnd = tail.indexOf(delimiter, bodyStart);
  assert.ok(bodyEnd >= 0, `Could not locate end of ${functionName}`);
  return tail.slice(0, bodyEnd + delimiter.length + 1);
}

test('all authenticated SECURITY DEFINER RPCs enforce signed-in identity and intended role/ownership', () => {
  const names = [
    'create_workspace','create_workspace_invite','accept_workspace_invite',
    'claim_shift_request','decide_shift_request','cancel_shift_request',
    'clock_in','clock_out','decide_leave_request','cancel_leave_request','publish_week',
    'record_inventory_movement','transfer_inventory_stock'
  ];
  for (const name of names) {
    const body = functionDefinition(name);
    assert.match(body, /security definer/i, `${name} must be explicitly privileged only where intended`);
    assert.match(body, /auth\.uid\(\)/i, `${name} must derive caller identity from Supabase Auth`);
  }
  for (const name of ['create_workspace_invite','decide_shift_request','decide_leave_request','publish_week','record_inventory_movement','transfer_inventory_stock']) {
    assert.match(functionDefinition(name), /private\.is_workspace_manager\(/i, `${name} must enforce manager permissions`);
  }
  assert.match(schema, /grant execute on function public\.create_workspace\(text,text,text\) to authenticated/i);
  assert.match(schema, /revoke all on function public\.create_workspace\(text,text,text\) from public, anon/i);
});

test('transactional SQL integration test covers workflow and rejects actor-id spoofing', () => {
  const testSql = read('database/tests/manager_staff_workflow_test.sql');
  assert.match(testSql, /\bBEGIN;\s*CREATE TEMP TABLE/i);
  assert.match(testSql, /ROLLBACK;/i);
  for (const expected of [
    'owner_workspace_create','staff_cannot_invite','invite_single_use',
    'staff_exchange_request_insert','client_cannot_supply_requester_id',
    'client_cannot_supply_shift_created_by','manager_approves_atomic_exchange',
    'manager_approves_cover','staff_clock_in_out','leave_approval_and_notification',
    'staff_cannot_publish','profile_update_self_only','cross_workspace_isolation','manager_edits_and_reassigns_task','staff_cannot_update_another_task','assigned_staff_updates_task_status','staff_cannot_create_task','manager_create_and_assign_task',
    'manager_create_inventory_item','manager_records_opening_stock','manager_transfers_stock_atomically','inventory_prevents_negative_stock','inventory_ledger_has_no_direct_client_writes','staff_reads_workspace_inventory','staff_reads_rls_scoped_balance_view','staff_cannot_record_inventory_stock','staff_cannot_create_inventory_item'
  ]) assert.ok(testSql.includes(expected), `Missing integration assertion ${expected}`);
  assert.doesNotMatch(testSql, /INSERT INTO public\.shifts\([^\n]*created_by\)\s*VALUES[^;]*\n\s*RETURNING/i,
    'normal shift inserts must not provide created_by; the explicit spoof test is separate');
  assert.match(read('database/verify.sql'), /rls_enabled_tables/);
  assert.match(read('database/verify.sql'), /authenticated_policies/);
});


test('Supabase pgTAP suite checks core database security and rollback isolation', () => {
  const pgtap = read('supabase/tests/rls_schema.test.sql');
  assert.match(pgtap, /select plan\(18\)/i);
  assert.match(pgtap, /RLS is enabled on every Rotaboard table/i);
  assert.match(pgtap, /no application RLS policy grants anonymous or PUBLIC access/i);
  assert.match(pgtap, /every foreign key has a supporting leading-column index/i);
  assert.match(pgtap, /authenticated business RPCs are not executable by anonymous users/i);
  assert.match(pgtap, /select \* from finish\(\)/i);
  assert.match(pgtap, /rollback;/i);
});


test('global business onboarding is English-first and stores regional workspace settings', () => {
  assert.match(html, /workforce operations for retail, hospitality and frontline business teams/i);
  assert.match(app, /Set up your business/);
  for (const industry of ['Retail','Supermarket','Restaurant','Hospitality','Warehouse','Services']) {
    assert.match(app, new RegExp('value=\"' + industry + '\"'));
  }
  for (const currency of ['USD','GBP','EUR','BDT','INR','PKR']) {
    assert.match(app, new RegExp('value=\"' + currency + '\"'));
  }
  assert.match(app, /p_currency_code:pending\.currencyCode/);
  assert.match(app, /industry:pending\.industry/);
  assert.match(app, /currency_code:data\.currencyCode/);
  assert.match(app, /workspaces\(id,name,timezone,industry,week_starts,currency_code\)/);
  assert.doesNotMatch(app, /profileLanguage|option>বাংলা<|option>Español<|option>Français</);
});

test('product documentation distinguishes current workforce features from future modules', () => {
  const readme = read('README.md');
  assert.match(readme, /English only/);
  assert.match(readme, /Industry selection is foundational metadata only/);
  assert.match(readme, /Inventory management/);
  assert.match(readme, /Task management scope/);
  assert.match(readme, /not claims about the current build/);
});


test('Inventory MVP includes a branch-scoped append-only ledger with manager RPC controls', () => {
  const readme=read('README.md');
  assert.match(schema,/create table if not exists public\.inventory_items/);
  assert.match(schema,/create table if not exists public\.inventory_stock_movements/);
  assert.match(schema,/inventory_items_workspace_sku_uidx/);
  assert.match(schema,/inventory_movements_workspace_item_branch_idx/);
  assert.match(schema,/inventory_items_read_members/);
  assert.match(schema,/inventory_movements_read_members/);
  assert.match(schema,/inventory_items_insert_managers/);
  assert.match(schema,/inventory_movements_insert_managers/);
  assert.match(schema,/create or replace function public\.record_inventory_movement[\s\S]*?security definer/i);
  assert.match(schema,/create or replace function public\.transfer_inventory_stock[\s\S]*?security definer/i);
  assert.match(schema,/revoke insert, update, delete on public\.inventory_stock_movements from authenticated/i);
  assert.match(schema,/revoke all on function public\.record_inventory_movement[\s\S]*?from public, anon/i);
  assert.match(app,/function inventoryPage\(/);
  assert.match(app,/function inventoryItemModal\(/);
  assert.match(app,/function inventoryMovementModal\(/);
  assert.match(app,/function inventoryTransferModal\(/);
  assert.match(app,/sb\.from\('inventory_items'\)/);
  assert.match(app,/sb\.from\('inventory_stock_movements'\)/);
  assert.match(app,/sb\.rpc\('record_inventory_movement'/);
  assert.match(app,/sb\.rpc\('transfer_inventory_stock'/);
  assert.match(app,/function inventoryLowStock\(/);
  assert.match(app,/inventoryStockLevels\(/);
  assert.match(read('database/upgrade_inventory.sql'),/additive Inventory MVP upgrade/i);
  assert.match(readme,/stock ledger is append-only/i);
});

test('task operations have role-scoped UI and secure Supabase RPC paths', () => {
  assert.match(app, /function tasksPage\(/);
  assert.match(app, /function createTaskModal\(/);
  assert.match(app, /function rbSaveTask\(/);
  assert.match(app, /sb\.from\('tasks'\)/);
  assert.match(app, /sb\.rpc\('create_workspace_task'/);
  assert.match(app, /sb\.rpc\('update_workspace_task'/);
  assert.match(app, /sb\.rpc\('update_my_task_status'/);
  assert.match(schema, /tasks_read_assigned_or_managers/);
  assert.match(schema, /create table if not exists public\.tasks/);
  assert.match(schema, /private\.is_workspace_manager\(p_workspace_id\)/);
  assert.match(schema, /create or replace function public\.create_workspace_task[\s\S]*?security invoker/i);
  assert.match(schema, /create or replace function public\.update_workspace_task[\s\S]*?security invoker/i);
  assert.match(schema, /create or replace function public\.update_my_task_status[\s\S]*?security invoker/i);
  assert.match(schema, /v_assigned_to is distinct from auth\.uid\(\)/);
});
