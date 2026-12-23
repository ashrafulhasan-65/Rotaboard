# Rotaboard authentication setup

## Authentication mode

Rotaboard uses Supabase email + password authentication without email confirmation or a six-digit OTP.
Users can create an account and sign in immediately after signup. The email address is not verified.

The production configuration is:
- `authMode: 'link'` (the app's non-OTP mode)
- Signup and invitation registration use Supabase email + password.
- When Supabase email confirmation is disabled, signup returns an authenticated session and Rotaboard opens the user's workspace.
- Password recovery still relies on Supabase sending a recovery email.

## Supabase Dashboard settings

In **Authentication → URL Configuration**:

1. Set **Site URL** to `https://rotaboard-theta.vercel.app`.
2. Add this exact production redirect pattern to **Redirect URLs**:
   `https://rotaboard-theta.vercel.app/**`

In **Authentication → Sign In / Providers → Email**:
- Keep the Email provider enabled.
- Keep **Allow new users to sign up** enabled.
- Turn **Confirm email** OFF. This allows signup without sending a confirmation email. Supabase treats the supplied email as confirmed, so users can sign in immediately.
- Do not disable the Email provider itself.

No custom SMTP provider or domain is required for account creation when email confirmation is off. Password-recovery emails still need a working email-delivery configuration.

## Important security note

Because email confirmation is disabled, a person can register using an email address they do not own. Do not use email address alone as proof of identity. Keep workspace membership checks and database Row Level Security (RLS) enabled. Do not expose service-role keys in the browser or repository.

Automatic workspace invitation emails are disabled in this build. Managers can share the one-time invitation code with the invited staff member through a separate channel. The invited person registers with the same email address the manager invited.

## Verification checklist

- Open the production URL and create a new account with an unused email and password.
- Confirm that signup immediately opens the workspace without waiting for an email.
- Sign out and sign in again with the same email and password.
- Create one staff invitation, register the invited staff member with the invited email, and verify that the member joins the correct workspace.
- Test **Forgot password?** separately; password recovery still requires email delivery.
- Verify that users cannot access another workspace's data.

Do not share passwords or recovery links with anyone.
