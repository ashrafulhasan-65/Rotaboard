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

## How to run

1. Create the disposable Supabase project and run `database/schema.sql`.
2. Create three synthetic Auth users and one workspace for A/B plus a separate workspace for C.
3. Configure separate browser profiles/private sessions so A, B and C never share a session.
4. Run each action from the table above. For denied writes, confirm that no row changed by checking from the manager session or SQL Editor.
5. Capture test date, browser, user role, action and observed result in a separate release record.

Do not use a single manager account to infer staff permissions. Do not rely only on a successful `UPDATE ... RETURNING` result; under RLS a write can affect zero rows without exposing another user's row. Confirm state changes independently.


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
