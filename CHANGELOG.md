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
