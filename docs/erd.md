# Rotaboard database entity relationships

This diagram describes the 16 application tables in `database/schema.sql`. Supabase Auth owns the identity records; `profiles.id` links to `auth.users.id`. Workspace membership is the tenant boundary for café operations.

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : has
  AUTH_USERS ||--o{ WORKSPACES : creates
  WORKSPACES ||--o{ WORKSPACE_MEMBERS : contains
  AUTH_USERS ||--o{ WORKSPACE_MEMBERS : joins
  WORKSPACES ||--o{ WORKSPACE_INVITES : issues
  AUTH_USERS ||--o{ WORKSPACE_INVITES : creates
  WORKSPACES ||--o{ BRANCHES : has
  WORKSPACES ||--o{ SHIFTS : schedules
  BRANCHES ||--o{ SHIFTS : hosts
  AUTH_USERS ||--o{ SHIFTS : assigned
  SHIFTS ||--o{ SHIFT_REQUESTS : receives
  AUTH_USERS ||--o{ SHIFT_REQUESTS : requests
  WORKSPACES ||--o{ SHIFT_REQUESTS : scopes
  WORKSPACES ||--o{ NOTIFICATIONS : scopes
  AUTH_USERS ||--o{ NOTIFICATIONS : receives
  WORKSPACE_MEMBERS ||--o{ AVAILABILITY : sets
  WORKSPACE_MEMBERS ||--o{ ATTENDANCE_RECORDS : records
  WORKSPACES ||--o{ ATTENDANCE_RECORDS : scopes
  SHIFTS ||--o{ ATTENDANCE_RECORDS : relates
  WORKSPACE_MEMBERS ||--o{ LEAVE_REQUESTS : submits
  WORKSPACES ||--o{ LEAVE_REQUESTS : scopes
  WORKSPACES ||--o{ WEEKLY_SCHEDULE_PUBLICATIONS : publishes
  AUTH_USERS ||--o{ WEEKLY_SCHEDULE_PUBLICATIONS : publishes_as
  WORKSPACE_MEMBERS ||--o| MEMBER_PAY_RATES : rate
  WORKSPACE_MEMBERS ||--o| NOTIFICATION_PREFERENCES : configures
  WORKSPACES ||--o{ INTEGRATION_CONNECTIONS : configures
  WORKSPACES ||--o{ AUDIT_LOGS : records
  AUTH_USERS ||--o{ AUDIT_LOGS : acts
```

## Tenant and access notes

- `workspace_members` is the authoritative mapping of an Auth user to a workspace role (`owner`, `manager`, `staff`).
- `workspace_id` scopes the café's shared operational data. Composite foreign keys link member-owned records back to a valid workspace membership where applicable.
- `auth.uid()` identifies the caller. Self-owned insert defaults and RLS checks bind rows to that Auth identity.
- Manager-only actions use role-aware RLS and protected database functions. Function execution grants are restricted to the roles that need each callable RPC; trigger-only functions are not client-callable.
- `integration_connections` stores integration status/metadata only; this release does not store provider access tokens or implement external calendar/push delivery.


## Tasks

- `tasks.id` → `workspaces.id` (`workspace_id`, cascade delete)
- `tasks.assigned_to` → `auth.users.id` (nullable; task can be unassigned)
- `tasks.created_by` → `auth.users.id` (defaults to authenticated caller)
- `tasks.branch_id` → `branches.id` (nullable; optional location)
- Task reads are workspace/assignee scoped by RLS; manager mutations and assigned-user status changes are exposed only through SECURITY DEFINER RPCs with an empty search path.
