# Changelog

## [1.0.4] - 2026-12-23

- Prepared a dedicated Vibe96 source-release branch without seller-specific Supabase configuration files.
- Corrected the buyer configuration loader to load `Web App/config.js`, matching the setup guide and example template.
- Added a regression assertion for the buyer config filename contract.
- Added a release audit and buyer handoff document.
- Added a GitHub Actions workflow to run source checks and assemble a clean source ZIP artifact.
- Aligned the README and npm package metadata to release 1.0.4.
- Expanded the optional demo seed to four synthetic Auth users (one owner and three staff), with a nine-shift roster, availability, attendance and pending/approved leave requests.
- Added Netlify as a second hosted deployment route and documented the multi-user demo setup.
- Clarified third-party component licences and the bundled image provenance evidence requirement.
- Added 11 native PostgreSQL enum types for roles, statuses, availability, leave, and integration providers.
- Exported all five README screenshots on a 1920×1080 canvas for marketplace media requirements.
- Expanded the static source-integrity suite to 24 checks and added enum verification to `database/verify.sql`.

### Release safety

The seller's live app and default branch are not changed by this Vibe96 release branch. Buyers must create their own `config.js` from `config.example.js` and use their own Supabase project URL and publishable/anon key.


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
