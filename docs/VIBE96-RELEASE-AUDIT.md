# Vibe96 release audit — Rotaboard 1.0.4

Audit date: 23 December 2026
Source: dedicated `vibe96-release-1.0.4` branch, based on the reviewed repository revision.

## Release decision

**Conditional source-code release.** The source package is prepared for buyer-owned installation, but do not describe it as a fully hosted SaaS or claim that every optional integration is active.

## Package contents

- Static responsive HTML/CSS/JavaScript application and local visual assets.
- Buyer-only configuration template (`Web App/config.example.js`).
- Fresh-project database schema, optional synthetic demo seed, and read-only verification SQL.
- Supabase RLS/role policy documentation, pgTAP schema checks, and transactional manager/staff workflow tests.
- Optional invitation Edge Function source (requires buyer-owned Resend credentials and verified sender domain).
- Setup, deployment, ERD, manual test matrix, changelog, and licence note.
- Five product screenshots.

## Seller configuration and privacy

The seller's live `config.js` and duplicate `rotaboard-config.js` are deliberately excluded from this release branch/package. The buyer must copy `config.example.js` to `config.js` and enter their own Supabase project URL and publishable/legacy anon key. No service-role or secret key belongs in the browser.

## Live database review (read-only)

- 16 public application tables were found; RLS is enabled on all 16.
- Application policies are scoped to authenticated users and use workspace membership/manager checks.
- Effective broad table-level write grants observed are the intended limited DELETE grants on workspace_members, branches, shifts, and availability; other browser writes are column-scoped.
- SECURITY DEFINER application helpers/RPCs observed use an empty pinned search_path. Anonymous execution was not granted to the inspected application definer functions.
- Supabase Security Advisor reports leaked-password protection disabled. Buyer should enable it for their own project.
- Performance Advisor reports unused indexes. This is informational for a lightly used project; do not remove indexes without workload evidence.

No schema.sql, seed.sql, migration, or data mutation was run against the seller's live project during this audit.

## Verified scope and exclusions

Implemented workflows documented in the README: scheduling/publication, attendance/time clock, leave and availability, shift cover/exchange requests, team/branch operations, and CSV/ICS/report exports.

Not implemented/active in this release: automatic Google/Microsoft calendar sync, Slack/WhatsApp delivery, push delivery, statutory payroll/tax calculations, bank payments, and a shared pre-provisioned demo account. Invitation email is optional and requires the buyer to configure and deploy the Edge Function. Calendar support is ICS export only. Payroll output is an estimate/export only.

## Test boundaries

The included Node source-integrity suite checks syntax, assets, configuration placeholders, schema/RLS patterns, grants, helper/RPC guards, documentation and test presence. It is not a browser end-to-end test or penetration test.

The pgTAP and transactional PostgreSQL integration suites are included but must be run on a fresh disposable Supabase project/local Supabase stack. They were not executed against the seller's production database. Do not run the transactional workflow test against a live customer database.

## Buyer handoff

1. Create a new Supabase project.
2. Run `database/schema.sql` once on that empty project.
3. Copy `Web App/config.example.js` to `Web App/config.js`; add buyer-owned project URL and publishable/anon key.
4. Deploy only the contents of `Web App/` to static HTTPS hosting.
5. Configure Supabase Auth Site URL and Redirect URLs for the buyer's final URL.
6. Create the first owner account; test with a separate staff account.
7. Run `database/verify.sql`, then run the SQL tests only on a disposable database.
8. Keep optional invitation email disabled until Resend and the Edge Function are configured and delivery is tested.

## Commercial readiness note

This audit is a source-package and read-only live-project review. It is not a legal opinion, formal security certification, independent penetration test, or guarantee of Vibe96 acceptance. The Vibe96 listing must accurately state the implemented scope and the buyer-owned third-party service requirements.
