# Changelog

## [1.0.0] - 2026-12-13

Marketplace source release based on the Rotaboard Atelier Luxe application build 0.2.9.

- Included the complete static web application, local assets and optional Supabase invitation Edge Function.
- Added a fresh-project PostgreSQL schema with 16 application tables, indexes, RLS policies, protected RPCs and storage policies.
- Added a single placeholder-only buyer configuration template. No project credentials or private keys are distributed.
- Pinned the browser Supabase client to an exact CDN release with a verified SHA-384 SRI hash.
- Added buyer setup instructions for Cloudflare Pages and a local Python static server.
- Added five genuine application screenshots, RLS notes and an entity-relationship diagram.
- Added zero-dependency source validation tests and an npm lockfile for repeatable test commands.
- Documented local demo mode, buyer-owned Supabase configuration and optional email requirements.

### Explicit scope

This release does not provide automatic Google/Microsoft calendar sync, Slack/WhatsApp delivery, push delivery, a statutory payroll engine, payment processing or a pre-created shared Supabase demo account. These are not represented as implemented features.

Earlier internal development notes were not present in the supplied source archive and have not been reconstructed.

## [1.0.1] - 2026-12-13

- Split the HTML shell, stylesheet, configuration loader, application logic and overview animation into separate source files.
- Move membership/manager authorization helpers into the non-exposed `private` schema.
- Add missing foreign-key indexes identified by the connected Supabase database advisor.
- Restrict INSERT column grants so clients cannot submit owner/requester/user actor identifiers where the database can derive them from `auth.uid()`.
- Derive the pay-rate audit actor in a database trigger rather than accepting an actor ID from browser input.
- Remove a stale fresh-install REVOKE for an event-trigger function not defined by this source archive.
- Add explicit client-side manager checks to shift and branch write handlers.
- Add a transactional owner/manager/staff SQL workflow test and a read-only database verification query.
- Add a pgTAP structural security suite under `supabase/tests/` and instructions for running it through the Supabase CLI.
- Expand the Node source checks to 22 assertions, including authenticated RPC authorization guards and integration-test coverage.


## [1.0.2] - 2026-12-13

- Revoke all pre-existing table and sequence privileges for `anon`, `authenticated` and `PUBLIC` before applying the explicit per-table and per-column grants.
- Set matching default privileges so future public-schema tables and sequences are not automatically exposed to browser roles.
- Add pgTAP assertions for broad table-level write privileges, anonymous table access and the allowed table-level DELETE set.
- Expand read-only verification output to include effective table-level and column-level grants.
- Expand source integrity tests to 23 checks and document the latest validation results and the SQL tests that still require a disposable Supabase database.


## Unreleased — Global business platform foundation

- Repositioned product metadata and documentation from café-only workforce software to English-first workforce operations for frontline businesses.
- Added six business profiles to workspace onboarding: retail, supermarket/grocery, restaurant/café, hospitality/hotel, warehouse/logistics and service business.
- Added workspace timezone and currency selection during onboarding; currency is passed to the existing `create_workspace` RPC and industry is saved to the new workspace.
- Added editable workspace currency alongside industry selection in workspace settings.
- Removed the profile language selector so the application interface remains English-only.
- Renamed café-specific shared navigation and location copy to industry-neutral business terminology.
- Explicitly documented that inventory, task management, accounting/POS, automatic calendar sync, external notifications and country-specific payroll remain roadmap or unsupported items.
- This branch has not yet been merged or deployed. Existing Supabase projects must be checked for the updated workspace creation and currency flow before release.


## Unreleased — Task & Operations Management

- Added a workspace-scoped tasks table with assignee, optional location, deadline, priority and status fields.
- Added manager-only task creation and editing RPCs plus a protected status-update RPC for assigned staff and workspace managers.
- Added RLS: managers can read all tasks in their workspace; staff can read only tasks assigned to their own Auth user.
- Added the Tasks workspace page, task creation/edit modal, task status actions and summary counts for open, overdue and completed tasks.
- Connected task data loading and Realtime refresh to the existing Supabase cloud data layer; local demo mode supports browser-local task creation and progress changes.
- Expanded fresh-install schema and verification coverage from 16 to 17 application tables.
- Scope remains intentionally focused: recurring tasks, subtasks/checklists, attachments and comments are not included.
- This feature is on the follow-up branch and requires the new SQL schema to be applied to a disposable Supabase project before any live workspace can use it.
- Task mutation RPCs use SECURITY INVOKER, RLS, column-level grants and a database trigger; the implementation does not use SECURITY DEFINER task endpoints.


## Unreleased — Inventory MVP

- Added a workspace-scoped SKU catalogue with category, unit, active state and low-stock threshold.
- Added an append-only stock movement ledger for opening balances, receipts, adjustments and linked branch transfers.
- Added branch-level on-hand balances computed from all ledger entries through an RLS-respecting `security_invoker` view; the dashboard does not infer lifetime stock from a capped recent-movement feed.
- Added manager-checked RPCs for stock movements and atomic two-branch transfers, with advisory locking and negative-stock prevention.
- Revoked direct authenticated INSERT/UPDATE/DELETE privileges on the movement ledger; active members can read their workspace inventory and managers administer items.
- Added the Inventory page, item editor, movement and transfer forms, branch filter, low-stock alerts and recent history in local demo and connected Supabase modes.
- Added `database/upgrade_inventory.sql` as an additive upgrade from the 17-table Task & Operations baseline. It is not a replacement for the fresh-project `database/schema.sql`.
- Database/RLS/Manager-Staff tests are run on an isolated disposable Supabase project; production projects and production data are unchanged.


## Unreleased — Release hardening

- Added `database/upgrade_tasks.sql` for 16 → 17 table Task Operations upgrades; the Inventory upgrade then supports 17 → 19 tables.
- Corrected the config loader to read buyer-local `Web App/config.js` and removed the stale tracked personal Supabase project URL and anon key.
- Added source-integrity assertions for the config-file contract and both additive upgrade scripts.
