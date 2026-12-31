# Rotaboard — Business Operations Platform

**Marketplace source release:** 1.0.2 (existing package baseline)  
**Development branch:** Global business platform foundation  
**Category:** Business Operations / Workforce Management  
**Application type:** Responsive static web application with a buyer-owned Supabase backend

## Product overview

Rotaboard is an English-first workforce operations platform for businesses with hourly and frontline teams. It is designed around a shared operational core: staff scheduling, shift coverage, attendance, leave, availability, location management and workforce reporting.

The product is being broadened beyond cafés to support retail stores, supermarkets and grocery businesses, restaurants, hospitality, warehouses and service businesses. The current release establishes industry-neutral workspace onboarding and regional workspace settings. Industry selection does **not** mean every industry-specific workflow is already implemented.

The application is a single-page HTML/CSS/JavaScript frontend. Authentication and shared team data are provided by the business owner's own Supabase project. No custom application server or paid AI service is required by the frontend.

## Supported business profiles

Workspace setup currently offers these business profiles:

- Retail store
- Supermarket / grocery
- Restaurant / café
- Hospitality / hotel
- Warehouse / logistics
- Service business

The selection is workspace metadata for positioning and future templates. It does not yet automatically create industry-specific departments, job roles, inventory rules or task checklists.

## Language and regional settings

- **Application interface:** English only.
- **Workspace time zone:** selected during onboarding and editable in workspace settings.
- **Workspace currency:** USD, GBP, EUR, BDT, INR or PKR can be selected during onboarding and changed in workspace settings.
- Currency selection stores the workspace's ISO currency code. It does not currently provide a complete locale-aware money-formatting layer or country-specific payroll/tax calculations.
- Date and time display remains based on the app's existing browser formatting and workspace time-zone behavior; full country-specific locale handling is a future task.

## Seven implemented differentiating features

1. **Weekly scheduling and publication** — managers create, assign and publish shifts; the app checks overlapping shifts, approved leave and availability before saving.
2. **Attendance and time clock** — staff can clock in/out; connected mode records attendance in Supabase and supports manager review.
3. **Leave and availability workflows** — staff submit leave requests and set weekday availability; managers review leave decisions.
4. **Shift cover and exchange requests** — staff request coverage or shift exchanges; managers review and decide requests.
5. **Team operations and reporting** — staff roles, locations, audit history, schedule CSV/ICS export and estimated payroll CSV support daily administration.
6. **Task & operations management** — managers create and assign tasks with priorities, deadlines and locations; staff update progress on tasks assigned to them. Connected mode uses Supabase RPCs and row-level security.
7. **Inventory management** — managers maintain a SKU-based item catalogue, branch-level stock, append-only stock movements, inter-branch transfers and low-stock alerts. Staff can view workspace inventory; cloud stock writes are restricted to guarded database RPCs.

Additional screens include the overview dashboard, staff directory, approvals, notifications, profiles, workspace settings, reports, location management, inventory and integration status.

## Product screenshots

The screenshots below show the current hospitality sample workspace. They are sample/demo content, not evidence that every industry-specific workflow is complete.

| Overview dashboard | Weekly schedule |
|---|---|
| ![Rotaboard overview dashboard](docs/screenshots/01-overview.webp) | ![Rotaboard weekly schedule](docs/screenshots/02-schedule.webp) |

| Team management | Attendance and time clock |
|---|---|
| ![Rotaboard team management](docs/screenshots/03-team.webp) | ![Rotaboard attendance and time clock](docs/screenshots/04-attendance-time-clock.webp) |

**Reports and payroll**

![Rotaboard reports and payroll](docs/screenshots/05-reports-payroll.webp)

## Planned product expansion

The following are roadmap items, not claims about the current build:

1. **Industry templates** — department and job-role presets, shift patterns and operational checklists for each business profile.
2. **Revenue and expense tracking** — basic operational totals and branch-level summaries, without claiming to replace a POS or accounting system.
3. **Demand-aware scheduling** — staffing suggestions using historical demand and manager-entered busy periods.
4. **Multi-location analytics** — consistent branch comparisons and consolidated workforce reporting.
5. **Global readiness** — complete currency formatting, locale-aware date handling, country-specific payroll boundaries and regional subscription pricing.
6. **Billing and subscriptions** — plan limits, trials, billing history and a payment provider after market validation.

The product will not attempt to become a full POS, accounting suite or unrestricted CRM in the first expansion phase.

## Scope and limitations

- **Local demo mode is browser-local only.** The built-in Manager demo and Staff demo use sample data stored in that browser. This is a UI walkthrough, not a shared, RLS-protected demo account.
- **Connected mode requires buyer-owned Supabase setup.** The source archive does not contain a live Supabase URL, key or pre-created demo Auth account.
- **Payroll is an estimate/export.** It does not calculate taxes or statutory deductions, make bank payments, or replace a payroll provider.
- **Calendar support is export-only.** Published shifts can be exported as .ics; automatic Google/Microsoft calendar synchronization is not implemented.
- **External integrations are not active** in this release: Google, Microsoft, Slack, WhatsApp and push notification delivery.
- **Invitation email is optional.** The included Supabase Edge Function needs buyer-owned Resend credentials and a verified sender domain. It is disabled by default.
- **Multi-workspace switching is not enabled.** An authenticated account loads its active workspace membership.
- **Industry selection is foundational metadata only.** It does not automatically create industry-specific departments, POS, accounting or country-specific compliance.
- **Task management scope:** tasks support one assignee, one optional location, one optional deadline, four priorities and four statuses. Recurring schedules, checklists/subtasks, attachments and task comments are not yet implemented.
- **Inventory MVP scope:** item name, workspace-unique SKU, category, unit and low-stock threshold; stock by active branch; opening, receive, adjustment and linked branch-transfer movements; low-stock indicators. The stock ledger is append-only and the on-hand balance is calculated from an RLS-respecting database view. It does not include POS checkout, purchase-order automation, supplier payments, barcode hardware, accounting, batch/expiry tracking or inventory valuation.
- **Inventory permissions:** all active workspace members can view inventory; only managers can manage the catalogue or record stock. Direct client writes to the stock ledger are revoked; guarded database RPCs write movements.
- **Existing Supabase projects need additive upgrades before cloud tasks or inventory can work.** For the 16-table baseline, apply `database/upgrade_tasks.sql` then `database/upgrade_inventory.sql`; for an existing 17-table Task & Operations baseline, apply only `database/upgrade_inventory.sql`. Verify and back up the exact target schema first. Never rerun the fresh-project `database/schema.sql` against an existing workspace. Both upgrade paths were tested on the disposable QA database; production remains unchanged.
- **Static hosting is required.** There is no Node build step. Supabase JS is loaded from a pinned jsDelivr CDN release with SRI; the browser needs network access.

## Package structure

```text
Rotaboard/
├── README.md
├── HowToSetup.md
├── CLAUDE.md
├── CHANGELOG.md
├── LICENSE-NOTE.md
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
│   ├── upgrade_tasks.sql
│   ├── upgrade_inventory.sql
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
npm run check
```

Static checks do not replace real Supabase signup, owner/manager/staff, RLS-isolation and browser workflow tests. The buyer must run the SQL test suite on a fresh disposable Supabase database.

## Dependency

The app loads `@supabase/supabase-js` **2.120.0** from jsDelivr using an exact version URL, SHA-384 Subresource Integrity and anonymous CORS. The client tag remains in `Web App/index.html`; application source is organized under `Web App/assets/js/`.

## Verification included

- `database/verify.sql` — read-only schema/RLS/index and effective grant verification.
- `database/tests/manager_staff_workflow_test.sql` — transactional manager/staff integration test for a disposable Supabase project; creates synthetic Auth users and rolls all test records back.
- `Web App/tests/source-integrity.test.mjs` — dependency, source, grants, policy and documentation checks.
