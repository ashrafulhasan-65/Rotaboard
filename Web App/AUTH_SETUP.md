# Rotaboard authentication setup

## What the application now implements

- Email + password signup and sign-in through Supabase Auth.
- A six-digit signup confirmation screen using `verifyOtp({ type: 'signup' })`.
- Resending the signup confirmation email through `auth.resend({ type: 'signup' })`, with a client-side 60-second cooldown. Supabase also enforces server-side email rate limits.
- Password recovery email requests through `resetPasswordForEmail()` and password updates through `updateUser()` after the recovery session is returned.
- Password recovery is handled through the Supabase `PASSWORD_RECOVERY` auth event.

## Required Supabase Dashboard configuration

These settings are project-level and must be checked in the Supabase Dashboard; the GitHub/Vercel deployment cannot change them.

1. Open **Authentication → URL Configuration**.
2. Set the Site URL to the stable production URL: `https://rotaboard-git-main-aranimemove-3762.vercel.app`.
3. Add `https://rotaboard-*.vercel.app/**` to Redirect URLs so production deployment URLs and previews can return to the app. Keep this pattern limited to this Rotaboard Vercel project.
4. Open **Authentication → Email Templates → Confirm signup**.
5. Change the confirmation email so it displays the token, for example:

   ```html
   <h2>Confirm your Rotaboard account</h2>
   <p>Enter this six-digit code in Rotaboard to verify your email:</p>
   <h1>{{ .Token }}</h1>
   ```

6. Save the template. The signup UI expects a six-digit code. If the template sends only `{{ .ConfirmationURL }}`, the user receives a link rather than a code and the OTP screen cannot be completed.
7. Confirm that **Email provider** and **Confirm email** are enabled.

## Email delivery

Supabase's default email service is intended for limited testing and is rate-limited. Configure a trusted custom SMTP provider before relying on signup and password-recovery email delivery in production.

## Verification checklist

- Register with an email address not already registered; confirm the confirmation email contains a six-digit code.
- Enter the code in Rotaboard and verify that the manager workspace is created exactly once.
- Request a resend and confirm a new code arrives; repeated requests inside 60 seconds should be blocked by the UI.
- Sign out, sign in with the same email and password, and confirm the workspace loads.
- Use **Forgot password?**, open the recovery email, set a new password, and confirm that the new password works.
- Do not share passwords, OTPs, or recovery links with anyone.

## Current limitation

The application code and Vercel deployment can implement the client-side flow, but the Supabase email template and URL allowlist are not managed by this repository. Do not mark OTP email delivery as production-verified until the Dashboard settings above are saved and the full email round-trip has been tested.