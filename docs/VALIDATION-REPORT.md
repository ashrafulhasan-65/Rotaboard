# Rotaboard source validation report — 1.0.4

Date: 23 December 2026

## Current release branch checks

- Release branch created from the reviewed source commit.
- Seller-specific `Web App/config.js` and `Web App/rotaboard-config.js` excluded from the release branch.
- Buyer template `Web App/config.example.js` retained.
- Found and corrected a setup defect: the config loader previously requested `rotaboard-config.js` while the buyer guide instructed creation of `config.js`. The release branch now loads `config.js`.
- Added source-integrity assertions to prevent the config filename mismatch from returning.
- Updated README and npm package metadata to 1.0.4.
- Added `docs/VIBE96-RELEASE-AUDIT.md` with package scope, live read-only security findings, limitations, and buyer handoff steps.
- Added a GitHub Actions workflow intended to run `npm ci`, `npm run check`, `npm test`, configuration hygiene checks, and build a ZIP artifact.

**Important:** The GitHub Actions workflow has been added, but no completed workflow run or generated ZIP artifact has yet been verified in this audit. Do not interpret the pipeline as a passing test until a successful run is visible.

## Live Supabase read-only review

- 16 public application tables found; RLS enabled on all 16.
- Policies inspected; policies are assigned to authenticated users and use user/workspace membership or manager checks.
- Broad table-level browser write grants observed only for the limited DELETE set: `workspace_members`, `branches`, `shifts`, and `availability`. Other writes are column-scoped.
- Inspected SECURITY DEFINER functions use an empty pinned search path; anonymous execution was not granted to the inspected functions.
- Security Advisor warning: leaked-password protection is disabled. Enable it in the buyer's own Supabase project.
- Performance Advisor reports unused indexes. These are informational; do not remove them without workload evidence.

No `schema.sql`, `seed.sql`, migration, or data mutation was run against the seller's live project.

## Tests not yet verified for release 1.0.4

- Current Node source-integrity test suite: pending successful CI run.
- pgTAP schema suite: included, not executed against the seller's live database.
- Transactional manager/staff workflow suite: included, not executed against the seller's live database.
- Fresh buyer Supabase install: not executed.
- Browser end-to-end test with separate owner and staff accounts: not executed in this audit.
- Formal penetration test: not performed.

Run SQL integration tests only on a fresh disposable Supabase project/local stack. Never run the transactional test fixture against a production database with active traffic.

## Product scope limitations

Automatic Google/Microsoft calendar sync, Slack/WhatsApp delivery, push delivery, statutory payroll/tax calculations, and bank payments are not implemented. Calendar support is ICS export; payroll is estimate/export only. Invitation email is optional and requires buyer-owned Resend setup and a verified sender domain.

This report is a source-package and read-only database review, not a penetration-test certificate, legal opinion, or Vibe96 acceptance guarantee.
