# Rotaboard source validation report — 1.0.2

Date: 13 December 2026

## Checks completed in the package workspace

| Check | Result | Detail |
|---|---|---|
| `npm ci` | PASS | Lockfile install completed successfully. |
| `npm run check` | PASS | All authored browser/test JavaScript passed Node syntax checking. |
| `npm test` | PASS | 23 tests passed; 0 failed. |
| `npm audit` | PASS | 0 vulnerable npm packages reported. |
| Archive configuration scan | PASS | Exactly one `config.example.js`; no shipped `config.js` or `.env.example`. |
| Secret scan | PASS | No buyer project URL, publishable key, or service-role key is included. |
| Supabase CDN integrity | PASS | `@supabase/supabase-js@2.120.0` is exact-version pinned and carries SHA-384 SRI. |
| Static database structure | PASS | 16 app tables, RLS statements, authenticated policies, UPDATE `WITH CHECK`, protected RPC grants and FK index declarations are present. |
| Static privilege review | PASS | Schema revokes existing browser-role table/sequence grants before restoring the documented least-privilege grants. |
| README assets | PASS | Five real product-screen screenshots are linked and included. |
| ZIP integrity | PASS | Archive extraction test succeeded. |

## Database tests included but not executed here

The source contains two database test layers:

- `supabase/tests/rls_schema.test.sql` — 12 pgTAP assertions for RLS coverage, policies, least-privilege grants, FK indexes, `SECURITY DEFINER` search paths and anonymous RPC denial.
- `database/tests/manager_staff_workflow_test.sql` — transactional synthetic owner/manager/staff workflow test, including invite acceptance, shift exchange/cover, attendance, leave, actor-ID spoof denial and cross-workspace isolation. It rolls back its fixture rows and is only for a disposable test database.

These SQL files were inspected and checked structurally by the Node test suite, but **the pgTAP and transactional PostgreSQL tests were not executed against a fresh local Supabase database in this environment**. Run them only on a fresh/disposable project using the documented Supabase CLI steps. Do not run the transactional fixture against a production database.

## External setup still required

- A dedicated, working Supabase Auth demo user and demo dataset must be created in a seller-controlled Supabase project. The archive contains synthetic seed SQL but no pre-created login or credentials.
- The public live demo URL is managed separately from this source archive and is not changed by this package build.
- Browser end-to-end tests using separate owner, manager and staff sessions should be completed on the buyer's configured Supabase project before real employee data is stored.

## Scope

This report records package-level checks only. It is not a Vibe96 audit result, a penetration test, or proof that a newly provisioned Supabase database has executed the SQL without error.


## Task management branch validation note

The `feature/task-operations` branch adds a seventeenth application table (`public.tasks`) and three protected task RPCs. The automated source-integrity and pgTAP suites are updated for this addition. This report is not evidence of a successful live Supabase migration; apply the schema only to a disposable project first, then execute the task workflow tests listed in `docs/manual-test-matrix.md`.
