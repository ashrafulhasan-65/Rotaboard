# Manual release test matrix

Run this against a disposable Supabase project created from `database/schema.sql`, not against a production workspace. Use two distinct Auth users: User A as workspace owner/manager and User B as staff in the same workspace. Create User C in a separate workspace for cross-tenant isolation.

| Area | User/action | Expected result |
|---|---|---|
| Authentication | Signed-out visitor reads any application table | Denied/no rows |
| Profiles | User A reads and updates A profile | Allowed |
| Profiles | User A reads or updates User B profile directly | Update denied; profile read limited to active teammates only |
| Shifts | Manager creates, edits, publishes and deletes a shift in own workspace | Allowed |
| Shifts | Staff creates/edits/deletes a shift | Denied |
| Shifts | User C queries User A workspace shifts | No rows |
| Availability | Staff upserts own weekday availability | Allowed; row identity is derived from `auth.uid()` |
| Availability | Staff submits another user's identity in a direct insert | Denied by RLS |
| Leave | Staff submits own leave request | Allowed as pending |
| Leave | Staff approves or changes another user's request | Denied; manager RPC required |
| Shift requests | Staff requests cover for their own published shift | Allowed |
| Shift requests | Staff claims own request or claims an overlapping/ineligible shift | Denied by RPC validation |
| Attendance | Staff clocks in/out for own account | Allowed through RPC |
| Attendance | Staff writes another user's attendance row directly | Denied |
| Payroll data | Staff reads or changes member pay rates | Denied |
| Payroll data | Manager reads/updates pay rates in own workspace | Allowed |
| Workspace membership | Manager attempts to promote a staff member to owner | Denied; ownership transfer is not supported |
| Cross-tenant writes | User A tries to assign User C's workspace ID to a write | Denied by membership and RLS checks |
| Storage | User A uploads/deletes an avatar outside their own user folder | Denied |
| Exports | Signed-in user exports schedule CSV/ICS | Export contains only data loaded for their permitted workspace |

## Task & Operations Management

| ID | Role | Test | Expected result |
|---|---|---|---|
| TASK-01 | Manager | Create a task with title, assignee, priority and deadline | Task is saved to the active workspace and appears in the task list. |
| TASK-02 | Manager | Assign a task to an active member of another workspace | RPC rejects the assignment. |
| TASK-03 | Staff | Open the Tasks page | Only tasks assigned to the signed-in user are returned by RLS. |
| TASK-04 | Staff | Start and complete an assigned task | Status changes persist through the protected status RPC. |
| TASK-05 | Staff | Attempt to update another employee's task | RPC rejects the change. |
| TASK-06 | Manager | Edit a task's title, assignee, location, deadline, priority and status | Changes persist and are visible after refresh to authorized members. |
| TASK-07 | Unauthenticated | Call task mutation RPCs | Execution is denied. |
| TASK-08 | Two workspaces | Query tasks from another workspace | No cross-workspace task data is returned. |
| TASK-09 | Staff | Attempt to change task title, assignee, priority or deadline directly | Database rejects the metadata change. |
| TASK-10 | Manager | Assign a task to a suspended member or inactive/foreign branch | Database rejects the assignment. |

## Browser demo checks

These checks can be performed without enabling a hosted database:

1. Open the Vercel preview in a clean browser session and enter the Manager demo.
2. Create a task, assign it to a demo staff member, set a priority and optional deadline, then reload the page.
3. Switch to the Staff demo account and confirm only that staff member's assigned tasks appear.
4. Change a task from To do to In progress and then Done; confirm the summary counts update.
5. Confirm the Tasks navigation, modal and task cards remain usable at narrow mobile widths.
6. Clear only the demo application's local storage and verify the sample workspace returns to its initial state.

Local demo mode is browser-local and is not a substitute for cloud RLS tests.

## How to run database checks

1. Create a disposable Supabase project and run `database/schema.sql` once.
2. Create synthetic Auth users and workspaces for manager, staff and cross-workspace tests.
3. Configure separate browser profiles/private sessions so users never share an Auth session.
4. Run the pgTAP suite and transactional SQL workflow test only on this disposable project.
5. Record the exact schema commit, test command, environment and observed result.
6. For an existing 16-table project, stop and prepare a reviewed additive migration; do not rerun the fresh-project schema.

Do not use a single manager account to infer staff permissions. Do not rely only on a successful `UPDATE ... RETURNING` result; under RLS a write can affect zero rows without exposing another user's row. Confirm state changes independently.
