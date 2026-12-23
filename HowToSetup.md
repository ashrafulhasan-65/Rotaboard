# How to set up Rotaboard

This guide is for a buyer deploying Rotaboard with a Supabase project they own.

## 1. Requirements

- A new Supabase project owned by the buyer
- A modern browser and internet connection
- One static hosting target (Cloudflare Pages, Netlify or Vercel) and Python 3 for local testing
- Optional: a Resend account and verified sender domain for invitation emails

Rotaboard is a static single-page app with no frontend bundling/build step. The included zero-dependency npm manifest is used only for reproducible source tests; the runtime Supabase client is loaded from a pinned jsDelivr URL with SRI. The exact browser client is `@supabase/supabase-js@2.120.0` and its HTML tag uses `integrity="sha384-WNkkpSDVun++lc5olg6hk3UJoG6WIndnfdfLtjOTYBJYWqroRMUETn46wGgXAmM5"` with `crossorigin="anonymous"`.

## 2. Create a fresh Supabase database

1. Create a new Supabase project.
2. Open **SQL Editor**.
3. Open `database/schema.sql`, copy its full contents and run it once in the new project's empty database.
4. Confirm the SQL Editor reports success. The schema creates 16 public tables, 11 native PostgreSQL enum types, indexes, Auth-linked triggers, helper/RPC functions, RLS policies, the private avatar bucket and Realtime publication entries where the platform permits them. It first revokes default table/sequence privileges from browser roles, then grants only the intended table/column actions. Self-owned insert records default their user identity from `auth.uid()`; manager-only team operations are protected by role-aware policies.
5. Do not run the fresh-install schema over a production database or valuable existing data without a migration review and backup.

`database/seed.sql` is optional. It is only for a dedicated synthetic demo workspace with four Auth users (one owner and three staff), and is not needed for normal signup.

## 3. Configure Supabase Auth

1. In Supabase **Authentication → URL Configuration**, set **Site URL** to the final HTTPS app URL.
2. Add the final app URL and any required preview URL to the **Redirect URLs** allow-list.
3. Enable email/password authentication.
4. Choose signup confirmation mode in `config.js`:
   - `authMode: 'link'` uses Supabase email confirmation links (default).
   - `authMode: 'otp'` uses the six-digit email verification flow. For OTP mode, update the Supabase **Confirm signup** email template to include `{{ .Token }}`.
5. Configure the Supabase project's email delivery for account confirmations. This is separate from the optional workspace invitation email function.

## 4. Create the buyer config file

1. Copy `Web App/config.example.js` to a new file named `Web App/config.js`. This is the only local config-file creation step.
2. In Supabase **Project Settings → API**, copy the Project URL and its **publishable key** (or legacy anon key, if that is what the project provides).
3. Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` in `config.js` with those values. The config property is `supabaseAnonKey`; a current `sb_publishable_...` key is accepted too.
4. Keep `authMode` as `link` or `otp` and leave `invitationEmailEnabled: false` until the optional Edge Function is fully configured.

Only a publishable/anon key belongs in browser configuration. **Never put a Supabase admin-only or secret key in `config.js`, HTML, or a public repository.** The source ZIP intentionally contains only `config.example.js`, not a configured `config.js`. The HTML shell loads `assets/styles.css`, then the pinned Supabase client and the three authored scripts in order: `assets/js/config-loader.js`, `assets/js/app.js`, and `assets/js/overview-intro.js`.

## 5. Create the first owner account

1. Open the hosted app over HTTPS (or the local server below).
2. Choose **Create account**, enter an email and password, and complete the Supabase email confirmation/OTP step.
3. During signup, enter the workspace name and timezone. The app calls the protected `create_workspace` RPC, which creates the workspace and makes the first authenticated user its `owner`.
4. Sign in again if the confirmation flow returns you to the login screen.
5. Invite staff using the in-app invitation code flow. Staff must register/sign in with the invited, verified email address to accept the invitation.

## 6. Install target A — Cloudflare Pages (static hosting)

1. Copy the contents of `Web App/` into a folder that will be the website root. The root must contain `index.html`, `config.js` and `assets/`.
2. In Cloudflare, create a Pages project using **Direct Upload**.
3. Upload the extracted website-root folder (or a ZIP containing those root files, depending on the current uploader interface).
4. Deploy and open the generated HTTPS `*.pages.dev` URL.
5. Add that exact URL to Supabase Auth Site URL and Redirect URLs.

Do not upload the entire source-code archive as the Pages document root. Publish the contents of `Web App/`.

## 7. Install target B — Netlify (static hosting)

1. Create a new Netlify site and choose **Deploy manually** (or connect the buyer-owned repository).
2. Publish the contents of `Web App/` as the site root; do not publish the repository root or the source ZIP.
3. Before deploying, copy `config.example.js` to `config.js` and enter the buyer-owned Supabase URL and publishable/anon key.
4. Deploy and open the generated HTTPS `*.netlify.app` URL.
5. Add that exact URL to Supabase Auth **Site URL** and **Redirect URLs**.
6. For a Git-connected site, set the publish directory to `Web App` and leave the build command empty because this app has no build step.

## 8. Install target C — local static server

For local testing, copy `Web App/config.example.js` to `Web App/config.js`, fill in your buyer-owned Supabase values, then run a static server from inside the `Web App/` folder:

```bash
cd "Web App"
python3 -m http.server 8080
```

Open `http://localhost:8080` in the browser. For Auth confirmation links, add `http://localhost:8080` to Supabase Redirect URLs during local testing. Do not use a `file://` URL; use an HTTP static server.

## 9. Change branding

- Search for the visible `Rotaboard` brand text in `Web App/index.html` and `Web App/assets/js/app.js`; update the document title, navigation brand and sign-in views consistently.
- The main theme colours are CSS custom properties near the beginning of `Web App/assets/styles.css` (`:root`). Update those values together so text contrast remains accessible.
- The small inline brand mark is the `brandMark` SVG constant in `Web App/assets/js/app.js`. Replace the SVG paths to change the symbol.
- Replace `Web App/assets/cafe-atmosphere.webp` with a licensed image using the same filename, or update every reference to its new relative path.

## 10. Optional invitation email delivery

The `send-workspace-invite` Supabase Edge Function is optional and disabled by default.

1. Install and authenticate the Supabase CLI for the buyer's account.
2. Link the local project from the package root.
3. Set buyer-owned function secrets:
   - `RESEND_API_KEY` — Resend API key
   - `EMAIL_FROM` — address on a verified Resend sender domain
   - `APP_BASE_URL` — final HTTPS app URL
4. Deploy the function:

   ```bash
   supabase functions deploy send-workspace-invite
   ```

5. Test an invitation. Only after successful delivery, set `invitationEmailEnabled: true` in `config.js` and redeploy the frontend.

Do not place Resend or Supabase secret keys in browser files. If email delivery is not configured, keep the function disabled and use the in-app invitation code flow.

## 11. Optional multi-user demo seed

1. In Supabase **Authentication → Users**, create four dedicated demo users with synthetic email addresses that you control: one owner and three staff. Use unique, non-personal demo credentials and do not reuse anyone's real password.
2. Copy all four Auth UUIDs.
3. In `database/seed.sql`, replace `v_owner_id`, `v_staff_1_id`, `v_staff_2_id` and `v_staff_3_id` with the corresponding UUIDs.
4. Run the seed in SQL Editor after `schema.sql`.
5. Sign in with the owner account to inspect manager views; use a separate staff account to inspect staff permissions. Do not publish demo passwords in the README or public listing.

The seed creates a synthetic café workspace, owner plus three staff memberships, a branch, nine scheduled shifts, weekday availability, a sample attendance record, and pending/approved leave requests. It is safe to re-run for the same four users. The SQL does not create Auth credentials itself. For a public walkthrough without any buyer/seller Supabase project, use the built-in browser-local Manager demo and Staff demo buttons instead.

## 12. Verify the database and role access

Run `database/verify.sql` in the Supabase SQL Editor after `database/schema.sql` to review table creation, RLS, policies, RPC grants and indexes. For local pgTAP checks, install Docker and the Supabase CLI, run `supabase start`, apply the fresh schema to the local Postgres instance (`psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f database/schema.sql`), then run `supabase test db` from the project root. The included `supabase/tests/rls_schema.test.sql` checks table coverage, RLS, policy openness, UPDATE checks, FK indexes, function search paths and RPC grants. For an end-to-end manager/staff check, use a separate disposable Supabase project and run `database/tests/manager_staff_workflow_test.sql` as the database administrator. It creates three synthetic Auth users in a transaction, tests invitation, shift exchange/cover, attendance, leave, role denials, actor-id spoof prevention and cross-workspace isolation, prints the assertions, and rolls back all test rows. Never run this transactional test on a production database with active traffic.

## 13. Run the included source checks

From the `Web App/` directory on Node.js 20 or newer:

```bash
npm ci
npm run check
npm test
```

The package has no third-party npm dependencies. These 24 source checks validate all authored JavaScript files, the pinned CDN/SRI tag, config placeholders, referenced local assets, table/RLS/policy coverage, least-privilege table grants, helper-function exposure, actor-column grants, foreign-key indexes and required setup/readme content. They do not replace live two-user authorization tests against the buyer's own Supabase project.

## 14. Verify a fresh installation

- Open the app over HTTPS and check for failed network requests or CDN integrity errors.
- Confirm the page uses local demo mode before config is created; with buyer values in `config.js`, confirm it reports connected mode.
- Register a dedicated owner account and create a workspace.
- Use a separate staff account to test the invitation acceptance and role-limited access.
- Create/publish a shift and verify it appears to the staff account.
- Test attendance, availability, leave submission/decision and shift cover/exchange.
- Verify CSV and ICS exports.
- Review RLS with separate owner/manager/staff accounts before entering real employee records.

This source archive does not contain a live Supabase project, demo password, or pre-created demo Auth user. The buyer/seller must provision and test those in a Supabase project they control.
