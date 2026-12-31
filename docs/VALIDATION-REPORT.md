# Rotaboard validation report — Inventory MVP branch

Validation date: 31 December 2026  
Branch: `feature/inventory-mvp`  
Base: `feature/task-operations`

## Source and CI status

- PR #1 source CI: [run 52997746466](https://github.com/ashrafulhasan-65/Rotaboard/actions/runs/52997746466) — 25/25 tests passed.
- PR #2 source CI: [run 52997904296](https://github.com/ashrafulhasan-65/Rotaboard/actions/runs/52997904296) — 27/27 tests passed.
- PR #4 source CI: [run 52997922415](https://github.com/ashrafulhasan-65/Rotaboard/actions/runs/52997922415) — 29/29 tests passed.
- JavaScript syntax validation passed on all three branches.
- Vercel preview for `feature/inventory-mvp` is Ready: https://rotaboard-git-feature-inventory-mvp-aranimemove-3762.vercel.app. The deployed runtime code includes the buyer-local config loader and Inventory UI; subsequent branch updates were documentation/test hardening.
- A green source CI run does not prove browser sign-in, hosted Supabase behavior or production readiness.

## Disposable Supabase database validation

An isolated Supabase project named `rotaboard-disposable-qa` was used. It is separate from the pre-existing inactive `rotaboard-demo` project. No production project was restored, migrated or written to.

The isolated QA database was returned to the pre-Task 16-table schema shape by removing only the Task and Inventory objects from its disposable instance. The additive upgrade scripts were then applied in release order: `database/upgrade_tasks.sql` (16 → 17 tables), followed by `database/upgrade_inventory.sql` (17 → 19 tables). The full fresh-project `database/schema.sql` was not rerun over an existing schema.

| Check | Result | Evidence |
|---|---|---|
| Additive Task upgrade | PASS | `database/upgrade_tasks.sql` applied successfully from the 16-table schema shape; added task table, RLS, invoker RPCs and Realtime entry |
| Additive Inventory upgrade | PASS | `database/upgrade_inventory.sql` applied successfully after Task upgrade; 17 → 19 tables |
| Inventory tables and RLS | PASS | `inventory_items` and `inventory_stock_movements` created; both RLS-enabled |
| Total application tables | PASS | 19 of 19 tables exist and have RLS enabled |
| pgTAP security suite | PASS | `supabase/tests/rls_schema.test.sql`, plan 18; final assertion `ok 18` |
| Manager/Staff workflow integration | PASS | 35 of 35 transactional assertions passed |
| Synthetic data cleanup | PASS | 3 synthetic Auth users and all fixture records were inside a transaction; test ended with ROLLBACK |
| Task authorization | PASS | Task RPCs are SECURITY INVOKER; assigned staff can update only their task status |
| Inventory authorization | PASS | Manager-checked inventory RPCs; members can read, staff cannot write |
| Stock ledger writes | PASS | Authenticated direct INSERT/UPDATE/DELETE grants are false; guarded RPCs are executable |
| Lifetime stock balance view | PASS | `inventory_stock_balances` is a `security_invoker` view; Staff RLS test returned only its workspace's two branch balances |
| Negative stock and transfers | PASS | Negative adjustment rejected; transfer created a balanced pair and branch balances changed atomically |
| FK support | PASS | Release-gate query found a supporting index for every public foreign key |
| Search-path review | PASS | Every SECURITY DEFINER function pins an empty search path |

The transactional workflow run reported:

- Owner/Manager and two Staff identities were simulated with separate synthetic Auth users.
- Manager created an item, recorded opening stock, and transferred five units between branches.
- The source and destination quantities were checked after transfer.
- A downward adjustment that would make stock negative was rejected.
- Staff could read its workspace catalogue, movement history and RLS-scoped balance view.
- Staff could not create inventory items, record stock, create tasks or change another employee's task.
- Existing invitation, shift exchange/cover, attendance, leave approval, notification and cross-workspace tests also passed.

This is database-level role simulation with JWT claims and `SET ROLE authenticated`. It is **not** a browser end-to-end login session with actual Manager and Staff passwords.

## Security advisor observations

The Supabase security advisor reported 13 callable SECURITY DEFINER functions. Eleven are the existing guarded workspace, invitation, shift, leave, attendance and schedule RPCs; two are the Inventory stock mutation RPCs. They are intentionally callable by authenticated users, derive identity from `auth.uid()`, check manager membership for inventory writes, pin an empty search path and are not executable by `anon`.

The advisor also reported unused-index informational notices because the disposable database has very little workload data. Its unindexed-foreign-key warning was cleared after adding the item foreign-key index. No direct inventory ledger write privilege is granted to authenticated users.

## Browser and release gates still open

- Manager and Staff have not yet completed a real browser sign-in test with separate password-bearing Auth accounts.
- The local browser demo form flows and narrow-screen Inventory page still need hands-on acceptance in a real browser.
- The current branch must pass GitHub Actions and receive code review.
- PR #1 and PR #2 remain separate upstream dependencies; merge order is PR #1, then PR #2, then Inventory PR #4.
- Do not restore `rotaboard-demo` or run these scripts against a production workspace without a reviewed migration, backup and explicit approval.

## Inventory MVP scope delivered in source

- Workspace-scoped item catalogue: name, case-insensitive SKU, category, unit, active flag and low-stock threshold.
- Branch-level stock derived from the append-only movement ledger.
- Opening balance, receive and adjustment movements.
- Atomic branch transfer recorded as linked transfer-out and transfer-in rows.
- Negative stock prevention and low-stock alert list.
- Manager-only writes; active workspace members can read inventory.
- Responsive Inventory page, item editor, movement/transfer forms, search and branch filter.
- Local demo state and connected Supabase data paths.

Not included: POS checkout, purchase orders, supplier payments, accounting, barcode hardware, batch/expiry tracking or inventory valuation.

## Release status

Inventory MVP is implemented on `feature/inventory-mvp` and is ready for review as a Draft PR. It is not merged into `main` or deployed to the production workspace. This report records source and disposable-database verification, not a penetration test or production certification.
