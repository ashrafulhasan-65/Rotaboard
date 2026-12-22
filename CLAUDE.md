# Rotaboard contributor guide

## Project shape

- Static frontend: `Web App/index.html` is the document shell. Styles live in `Web App/assets/styles.css`; browser logic is in `Web App/assets/js/app.js`; config loading and overview animation are separate scripts. No bundler is required.
- Buyer config: local-only `Web App/config.js` (not shipped); sole safe template: `Web App/config.example.js`. `config-loader.js` handles the optional file and local-demo fallback.
- Database source of truth: `database/schema.sql`.
- Optional synthetic demo records: `database/seed.sql`.
- Optional invitation email function: `supabase/functions/send-workspace-invite/index.ts`.

## Rules for changes

1. Read `README.md`, `HowToSetup.md` and the relevant SQL/function code before editing.
2. Keep the frontend dependency-light. Do not add a package manager or bundler unless the architecture is deliberately migrated and setup docs are updated.
3. Never add live Supabase credentials, service-role keys, Resend keys, access tokens or real customer data to source control.
4. Browser code may use only a Supabase publishable/anon key. Privileged operations belong in protected database RPCs or server-side functions.
5. Preserve workspace isolation and Row Level Security. Any schema change must include appropriate RLS policies, grants, RPC checks and updates to `docs/RLS-POLICIES.md`.
6. Do not describe UI placeholders as working integrations. Google/Microsoft calendar sync, Slack, WhatsApp and push integrations are not implemented in this release.
7. Payroll output is an estimate/export, not a statutory payroll engine or payment processor.
8. Keep local demo data clearly separate from connected Supabase data.
9. Update `CHANGELOG.md` and setup documentation when behavior or configuration changes.
10. Do not add screenshots, generated listing artwork, QA media, build output, `node_modules` or unrelated files to this source-only package.

## Validation checklist

- Keep Supabase JS pinned to the exact CDN version and preserve its SRI hash when changing the dependency.
- Run `npm ci && npm test` from `Web App/` after source changes.
- Run `npm run check`; the authored browser scripts are external files under `assets/js/`.
- Test desktop and narrow/mobile layouts.
- Check missing-config mode and valid-config mode.
- Review RLS for each new table and RPC.
- Exercise workflows using separate test owner/manager/staff accounts.
- Verify CSV and ICS exports.
- Confirm the package contains no real credentials before release.
