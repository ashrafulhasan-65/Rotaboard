# Database and Row Level Security notes

`database/schema.sql` is the authoritative fresh-project schema. It defines 19 application tables and enables Row Level Security (RLS) on each of them.

## Tables

| Table | Purpose | Access intent in schema |
|---|---|---|
| `profiles` | Auth-linked user profile | Self and workspace teammate reads; self profile updates |
| `workspaces` | Café workspace settings | Members read; managers update |
| `workspace_members` | Workspace role and membership | Workspace members read; managers administer within guard functions/policies |
| `workspace_invites` | Hashed, time-limited invite tokens | Managers read; token lifecycle via protected RPCs |
| `branches` | Café locations | Members read; managers manage |
| `shifts` | Scheduled work shifts | Members read published shifts; managers see/manage drafts and publish |
| `shift_requests` | Cover and exchange requests | Members read; staff create requests for their own assigned shifts; state changes use RPCs |
| `notifications` | In-app notifications | Users read and mark their own notifications |
| `availability` | Weekly availability preferences | User manages own entries; managers can read team availability |
| `attendance_records` | Clock-in/out records | User and managers read; writes use protected RPCs |
| `leave_requests` | Leave submissions and decisions | User submits; user/managers read; manager decisions use RPCs |
| `weekly_schedule_publications` | Published-week records | Workspace members read; publication uses RPC |
| `member_pay_rates` | Hourly rates | Managers only |
| `notification_preferences` | Per-user notification settings | User manages own settings |
| `integration_connections` | Integration metadata only | Managers read; no provider tokens stored here |
| `audit_logs` | Workspace audit history | Managers read |
| `tasks` | Assigned operational work with deadlines, priorities and status | Managers see all workspace tasks; staff see only tasks assigned to them; mutations use protected RPCs |
| `inventory_items` | Workspace catalogue with SKU, category, unit and low-stock threshold | All active members read; managers create/update through column grants and RLS |
| `inventory_stock_movements` | Append-only, branch-scoped stock history | Active members read; direct client INSERT/UPDATE/DELETE privileges are revoked; only manager-checked RPCs append movements |

## Security model

- User identity comes from Supabase Auth (`auth.uid()`). The profile trigger creates/maintains an app profile for new Auth users.
- Workspace membership and role checks are centralized in `private.is_workspace_member` and `private.is_workspace_manager`. Keep the `private` schema outside Supabase API exposed schemas; authenticated users receive schema usage and EXECUTE only so RLS policies can evaluate membership.
- Sensitive operations use narrowly granted `SECURITY DEFINER` RPC functions with `search_path = ''` and explicit `auth.uid()` plus role/ownership checks, including workspace creation, invite creation/acceptance, shift-request decisions, leave decisions, time clock actions and weekly schedule publication. Task mutations use SECURITY INVOKER RPCs, RLS and a trigger that limits staff to status-only updates. Inventory stock changes use narrowly granted SECURITY DEFINER RPCs with an empty search path and explicit manager checks; clients have no direct ledger write grants. `inventory_stock_balances` is a `security_invoker` view so the caller's movement-table RLS determines which balances are visible. Trigger-only functions are not executable by API roles.
- RLS is enabled on all 19 app tables. Storage policies restrict avatar files to the expected user-id folder and workspace visibility rules.
- The browser must use only a publishable/anon key. A service-role or secret key must never be placed in frontend code.
- `integration_connections` stores connection metadata only. OAuth tokens must be held in a trusted server-side secret store if integrations are implemented later.

## Deployment review

This document describes the policy intent visible in the supplied schema; it is not a penetration test or a substitute for project-specific security review. Before storing real employee data, test with separate owner, manager and staff Auth accounts, review the SQL policies and grants, and confirm no secret key is exposed in the browser.


## Caller identity on inserts

Self-owned records in `availability`, `leave_requests`, `notification_preferences` and `shift_requests` use a database column default of `auth.uid()`. The frontend does not send a caller-chosen `user_id`/`requester_id` for these inserts. Branch and shift `created_by` values also default to `auth.uid()`, and their insert policies verify that value. Attendance is written through authenticated clock RPCs which derive the employee from `auth.uid()`.

`member_pay_rates.user_id` is the target team member, not the actor. Only an authenticated workspace manager may write those rows; the policy also requires `updated_by = auth.uid()`. Staff cannot read pay-rate rows.

## Column privileges and actor attribution

Client INSERT grants omit self-identity columns such as `created_by`, `requester_id` and `user_id` where a safe `auth.uid()` default exists. Manager pay-rate changes do not accept `updated_by` from the browser; a database trigger stamps the authenticated actor. RLS policies then require the recorded actor to match `auth.uid()`.

The schema adds indexes to every foreign-key lookup reported as unindexed by the connected Supabase database advisor, in addition to the workload indexes used by workspace/date and status queries.


## Verification and test scope

Task RPCs deliberately use SECURITY INVOKER rather than bypassing RLS. Column grants permit the required fields; the task mutation trigger blocks non-manager changes to task metadata, and RLS limits staff to tasks assigned to their own Auth user. Inventory item writes use manager-scoped column grants and a mutation guard. Stock movements are append-only: authenticated users cannot directly INSERT, UPDATE or DELETE ledger rows; the only write path is through two SECURITY DEFINER RPCs that derive the actor from `auth.uid()`, check manager membership, validate active branches/items, prevent negative stock and create transfer pairs atomically. Lifetime balances come from `inventory_stock_balances`, a `security_invoker` aggregate view.\n\nThe source package includes three complementary checks:

- `Web App/tests/source-integrity.test.mjs` checks source completeness, CDN pin/SRI, placeholder-only config, RLS coverage, policy conditions, narrow actor-column grants, RPC guard patterns and supporting FK indexes.
- `database/verify.sql` is a read-only query set for a freshly installed Supabase project.
- `supabase/tests/rls_schema.test.sql` is a pgTAP suite for `supabase test db`; it validates 19-table RLS coverage, policy scope, UPDATE checks, foreign-key indexes, function search paths and RPC grants.
- `database/tests/manager_staff_workflow_test.sql` is a transactional integration test for a **disposable** Supabase project. It creates synthetic Auth users, tests manager/staff workflows and cross-workspace isolation, prints its result set, then rolls back all inserted users and rows.

The test file must not be run against a production database. It uses direct inserts into `auth.users` for test fixtures and requires a database-admin connection. The static source tests do not prove a new database has been provisioned; before real employee data is entered, run the integration test on a separate test project.


## Least-privilege SQL grants

The fresh-install schema first revokes all existing table and sequence privileges for `anon`, `authenticated` and `PUBLIC`, and applies matching default-privilege revocations for new objects created in the `public` schema. It then restores only the SELECT, specific-column INSERT/UPDATE and narrowly scoped DELETE rights needed by the browser app. This is intentional: a Row Level Security policy does not remove a broad SQL grant, so both layers must be reviewed together.

The pgTAP suite checks that authenticated has no broad table-level INSERT/UPDATE/TRUNCATE/REFERENCES/TRIGGER rights, anonymous has no direct table grants, and DELETE table grants exist only on branches, shifts, availability and workspace_members. Column-level grants are reviewed separately by `database/verify.sql`.
