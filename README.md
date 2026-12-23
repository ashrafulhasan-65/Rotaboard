# Rotaboard — Café Workforce Operations

**Marketplace source release:** 1.0.4  
**Application build included:** 0.2.9  
**Category:** Hospitality & Travel  
**Application type:** Responsive static web application with a buyer-owned Supabase backend

## Product overview

Rotaboard is a workforce coordination web app for independent cafés, small restaurants and hospitality teams. It brings weekly shift planning, staff attendance, leave requests, availability and shift-cover workflows into one place.

The application is a single-page HTML/CSS/JavaScript frontend with separated HTML, CSS, configuration loading, application logic and overview animation source files. Authentication and shared team data are provided by the buyer's own Supabase project. Self-owned inserts derive their user identity from `auth.uid()` defaults and are enforced by Row Level Security. No custom application server or paid AI service is required by the frontend.

## Public UI demo

Open [https://rotaboard-demo.vercel.app/](https://rotaboard-demo.vercel.app/) and choose **Manager demo** or **Staff demo** on the sign-in screen. This is a public, browser-local UI walkthrough with synthetic sample data; it does not connect to the seller's Supabase project, does not share changes between visitors, and is not a production account.

## Intended users

- Café owners and workspace administrators
- Café and restaurant managers
- Baristas, cashiers and service staff
- Small hospitality teams replacing spreadsheets and scattered shift messages

## Five implemented differentiating features

1. **Weekly scheduling and publication** — managers create, assign and publish shifts; the app checks overlapping shifts, approved leave and availability before saving.
2. **Attendance and time clock** — staff can clock in/out; connected mode records attendance in Supabase and supports manager review.
3. **Leave and availability workflows** — staff submit leave requests and set weekday availability; managers review leave decisions.
4. **Shift cover and exchange requests** — staff request coverage or shift exchanges; managers review and decide requests.
5. **Team operations and reporting** — staff roles, branches, audit history, schedule CSV/ICS export and estimated payroll CSV help with daily administration.

## Product screenshots

These are genuine Rotaboard application-screen captures included because the Vibe96 source-submission checklist asks for screenshots in the README. They are documentation images, not QA or before/after test media.

| Overview dashboard | Weekly schedule |
|---|---|
| ![Rotaboard overview dashboard](docs/screenshots/01-overview.webp) | ![Rotaboard weekly schedule](docs/screenshots/02-schedule.webp) |

| Team management | Attendance and time clock |
|---|---|
| ![Rotaboard team management](docs/screenshots/03-team.webp) | ![Rotaboard attendance and time clock](docs/screenshots/04-attendance-time-clock.webp) |

**Reports and payroll**

![Rotaboard reports and payroll](docs/screenshots/05-reports-payroll.webp)

## Additional modules

Overview dashboard, staff directory, approvals, notifications, profiles, workspace settings, reports, branch management and integration status screens.

## Scope and limitations

- **Local demo mode is browser-local only.** On the sign-in screen, use the built-in Manager demo or Staff demo buttons; sample data is stored in that browser and is not shared between devices. This is a UI walkthrough, not an RLS-protected shared demo account.
- **Connected mode requires buyer-owned Supabase setup.** The source archive does not contain a live Supabase URL, key, or pre-created demo Auth accounts. For a Supabase-backed demo, create four dedicated synthetic Auth users (one owner and three staff) in a separate demo project and run the optional `database/seed.sql` after replacing its four UUID placeholders. Never use the seller's production project or real employee data.
- **Payroll is an estimate/export.** It does not calculate taxes or statutory deductions, make bank payments, or replace a payroll provider.
- **Calendar support is export-only.** Published shifts can be exported as `.ics`; automatic Google/Microsoft calendar synchronization is not implemented.
- **External integrations are not active** in this release: Google, Microsoft, Slack, WhatsApp and push notification delivery.
- **Invitation email is optional.** The included Supabase Edge Function needs buyer-owned Resend credentials and a verified sender domain. It is disabled by default.
- **Multi-workspace switching is not enabled.** An authenticated account loads its active workspace membership.
- **Static hosting is required.** There is no Node build step. Supabase JS is loaded from a pinned jsDelivr CDN release with SRI; the browser needs network access.

## Package structure

```text
Rotaboard/
├── README.md
├── HowToSetup.md
├── CLAUDE.md
├── CHANGELOG.md
├── LICENSE-NOTE.md
├── .gitignore
├── Web App/
│   ├── index.html
│   ├── config.example.js
│   ├── package.json
│   ├── package-lock.json
│   ├── tests/
│   │   └── source-integrity.test.mjs
│   └── assets/
│       ├── styles.css
│       ├── cafe-atmosphere.webp
│       └── js/
│           ├── config-loader.js
│           ├── app.js
│           └── overview-intro.js
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   ├── verify.sql
│   └── tests/
│       └── manager_staff_workflow_test.sql
├── supabase/
│   ├── config.toml
│   ├── tests/
│   │   └── rls_schema.test.sql
│   └── functions/
│       └── send-workspace-invite/
│           └── index.ts
└── docs/
    ├── DEPLOYMENT.md
    ├── RLS-POLICIES.md
    ├── erd.md
    ├── manual-test-matrix.md
    └── screenshots/
```

`config.js` is intentionally not shipped. Copy `Web App/config.example.js` to `Web App/config.js` and fill in your own project values. There is exactly one example config file in this archive; no `.env.example` is included.

## Licence

See [`LICENSE-NOTE.md`](LICENSE-NOTE.md) and the licence displayed on the Vibe96 listing/checkout. Third-party libraries and fonts retain their own licence terms.

## Validation commands

The web app has no bundling/build step. A zero-dependency Node test harness is included for source integrity checks:

```bash
cd "Web App"
npm ci
npm test
```

The 24 Node checks validate JavaScript syntax, pinned CDN/SRI metadata, local asset references, configuration placeholders, least-privilege table grants, RLS/policy structure, authenticated RPC guards, FK indexes and buyer documentation. They are static source checks; the buyer must still run the SQL test suite on a fresh disposable Supabase database.

## Dependency

The app loads `@supabase/supabase-js` **2.120.0** from jsDelivr using an exact version URL, SHA-384 Subresource Integrity and anonymous CORS. The client tag remains in `Web App/index.html`; application source is organized under `Web App/assets/js/`.

## Verification included

- `database/verify.sql` — read-only schema/RLS/index and effective grant verification.
- `database/tests/manager_staff_workflow_test.sql` — transactional manager/staff integration test for a disposable Supabase project; creates synthetic Auth users and rolls all test records back.
- `Web App/tests/source-integrity.test.mjs` — 23 dependency, source, grants, policy and documentation checks.
