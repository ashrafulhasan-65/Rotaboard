# Rotaboard validation report — Task & Operations branch

Validation snapshot: 31 December 2026  
Branch: `feature/task-operations`  
Commit: `bdc817b7a9236465197462ea360213bebaa56f9f`

## Automated CI

| Check | Result | Evidence |
|---|---|---|
| JavaScript syntax check | PASS | GitHub Actions run 52955107244, job `validate` |
| Source-integrity tests | PASS | GitHub Actions run 52955107244, job `validate` |
| Latest workflow attempt | PASS | [Rotaboard CI run 52955107244](https://github.com/ashrafulhasan-65/Rotaboard/actions/runs/52955107244) |
| Earlier push validation | PASS | [Rotaboard CI run 52955103948](https://github.com/ashrafulhasan-65/Rotaboard/actions/runs/52955103948) |

The workflow's successful result covers the configured JavaScript syntax and source-integrity steps. It does not execute PostgreSQL, pgTAP, live Supabase Auth, browser end-to-end, penetration, load or production-readiness tests.

## Database structure and task authorization

- The fresh-project schema defines 17 application tables, including `public.tasks`.
- Task operations use three `SECURITY INVOKER` RPCs, RLS policies, column-level grants and a mutation guard trigger.
- Managers can create and edit workspace tasks. Staff can read assigned tasks and update their status only.
- The schema includes task indexes and Realtime publication configuration.

These are source-level findings. They are not proof that the SQL has been applied successfully to a hosted or local Supabase database.

## Database tests included but not executed

- `supabase/tests/rls_schema.test.sql` — pgTAP structural and privilege assertions, updated for the 17-table schema.
- `database/tests/manager_staff_workflow_test.sql` — transactional manager/staff task workflow tests using synthetic users and rollback fixtures.
- `database/verify.sql` — read-only checks for schema objects and effective grants.

**Not run:** pgTAP and transactional PostgreSQL tests have not been executed against a fresh disposable Supabase database in this environment. Do not treat their presence as a passing result.

## Hosted project and release constraints

- The previously connected `rotaboard-demo` Supabase project was reported inactive.
- It was not restored, billed, migrated or otherwise mutated.
- The existing 16-table workspace must not be upgraded by rerunning the full fresh-project `database/schema.sql`.
- A reviewed additive migration must be generated and tested against a disposable database before the task feature can be enabled for an existing workspace.
- Manager and Staff sessions must be tested independently in the browser before real employee data is used.
- The Vercel PR preview being Ready is a deployment status, not evidence that cloud workflows or database operations work end to end.

## Release status

The Task & Operations work remains in Draft PR #2, based on the open Global Business Platform PR #1. Merge order is PR #1, then PR #2, only after review and the database test gate. Production `main` has not been updated by these PRs.

This report is a source/CI validation record only. It is not a security audit, penetration test, or production certification.
