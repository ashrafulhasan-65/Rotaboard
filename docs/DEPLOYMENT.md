# Deployment notes

## Static frontend root

Publish the **contents** of `Web App/` as the document root. After the buyer creates `config.js`, the deployed root should contain:

```text
index.html
config.js
config.example.js
assets/styles.css
assets/cafe-atmosphere.webp
assets/js/config-loader.js
assets/js/app.js
assets/js/overview-intro.js
```

The source archive contains `config.example.js` only. `config.js` is buyer-created, ignored by `.gitignore`, and optional for the browser-local demo mode. The app loads it through `assets/js/config-loader.js`; when absent, the app starts in local demo mode.

No npm install or build step is required. The Supabase JS client is pinned to 2.120.0 and protected with a SHA-384 SRI hash in the HTML script element. Google Fonts are loaded remotely. The browser needs network access to these services.

## Supabase setup

Run `database/schema.sql` once on a new Supabase project. Configure Auth Site URL and Redirect URLs for the deployed HTTPS URL. Copy `Web App/config.example.js` to `Web App/config.js` and enter the buyer's Project URL and publishable/anon key.

## Optional Edge Function

The `send-workspace-invite` function requires `RESEND_API_KEY`, `EMAIL_FROM` and `APP_BASE_URL` secrets. Deploy using the Supabase CLI. Keep the frontend flag disabled until a real test invitation is delivered successfully.

## Release checks

- `index.html`, `config.js` and the assets directory resolve from the hosted root.
- No service-role/secret key is in HTML or browser config.
- Supabase Auth confirmation/OTP redirects return to the deployed app.
- Separate owner/manager/staff accounts have been tested.
- Supabase table and Storage RLS policies behave as intended.
- Invitation email remains disabled unless the Edge Function and sender domain are configured.
