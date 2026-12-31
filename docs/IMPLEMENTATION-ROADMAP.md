# Rotaboard implementation roadmap and release gates

Updated: 31 December 2026

This roadmap deliberately prioritizes safe release foundations before adding more product surface area.

## Gate 1 — Finish the current feature stack

1. Review and merge PR #1, Global Business Platform foundation.
2. Review PR #2, Task & Operations Management, against the updated base.
3. Keep both PRs unmerged until the database and browser test gates below are satisfied.
4. Do not treat a green source CI run as a live database test.

PRs:
- [#1 — Global business platform foundation](https://github.com/ashrafulhasan-65/Rotaboard/pull/1)
- [#2 — Task & Operations Management](https://github.com/ashrafulhasan-65/Rotaboard/pull/2)

## Gate 2 — Database compatibility and security verification

1. Create or access a disposable Supabase project only when a no-cost environment is available and explicitly approved.
2. Generate an additive migration from the actual existing 16-table schema using the Supabase CLI migration workflow. Do not invent a migration timestamp or run the fresh-install schema against an existing workspace.
3. Review migration SQL for task table, indexes, RLS, grants, trigger, three invoker RPCs and Realtime publication.
4. Run pgTAP and transactional manager/staff workflow tests on the disposable project.
5. Verify manager, assigned staff, unassigned staff, suspended member and cross-workspace behavior.
6. Test real signup, login, refresh, sign-out and workspace membership with separate Auth accounts.
7. Only after all checks pass, plan a production migration with backup and rollback steps.

Current constraint: the connected `rotaboard-demo` project was inactive. It has not been restored or changed because restoration may create a bill.

## Gate 3 — Browser acceptance

- Verify Manager and Staff demo workflows in desktop and mobile widths.
- Verify task creation, assignment, filtering/status changes, persistence and empty states.
- Verify schedule, leave, attendance, swaps and profile flows remain intact.
- Record screenshots and results; fix any regressions before moving the PR out of Draft.

## Gate 4 — Inventory MVP

After Gates 1–3, implement a deliberately small, industry-neutral inventory module:

- Items: name, SKU/code, category, unit, active state.
- Stock locations: reuse Rotaboard branches.
- Stock movements: opening balance, receive, adjustment and transfer with reason, actor and timestamp.
- Derived on-hand quantity from an auditable movement ledger; do not allow silent direct quantity edits.
- Low-stock threshold and manager alert/list.
- Manager-only item and stock movement administration; staff read access only if a manager enables it.
- CSV import/export with validation and duplicate handling.

Out of scope for the MVP: POS checkout, purchase-order automation, supplier payments, accounting, barcode hardware integrations and multi-currency valuation.

## Gate 5 — Operational finance and analytics

- Add simple revenue/expense records only after the data model and permissions are defined.
- Keep these as operational summaries, not a replacement for accounting or POS.
- Add branch comparisons only after timezone, currency and branch scoping are reliable.
- Add demand-aware scheduling only after sufficient trustworthy shift/attendance history exists.

## Gate 6 — Commercial readiness

- Add plan limits and billing only after product validation and legal/payment-provider review.
- Do not activate paid services or restore billable infrastructure without explicit cost approval.
- Publish accurate scope, privacy, data-retention, backup, support and licence documentation.

## Definition of done

A feature is not production-ready merely because its UI exists or source CI passes. It must have:
- clear role permissions enforced in the database,
- tenant isolation tests,
- successful disposable-database tests,
- browser acceptance for manager and staff,
- documented setup/upgrade and rollback paths,
- accurate limitations in README and release notes.
