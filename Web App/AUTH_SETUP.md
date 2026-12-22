# Rotaboard authentication setup

## Authentication mode

Rotaboard uses Supabase email + password authentication with an email confirmation link.
It does not ask users to enter a six-digit OTP.

The production configuration is:
- `authMode: 'link'`
- Signup and invitation registration request an email confirmation redirect to the current Rotaboard page.
- Password recovery redirects to the current Rotaboard page.
- After confirmation, the browser session is used to load or join the user's workspace.

## Supabase Dashboard settings

In **Authentication → URL Configuration**:

1. Set **Site URL** to `https://rotaboard-theta.vercel.app`.
2. Add this exact production redirect pattern to **Redirect URLs**:
   `https://rotaboard-theta.vercel.app/**`
3. Keep the app opened on this production hostname while testing confirmation and password-recovery links. Preview URLs are not part of the production allowlist.

In **Authentication → Sign In / Providers → Email**:
- Keep Email provider enabled.
- Keep email confirmation enabled.
- In **Authentication → Emails → Templates → Confirm signup**, keep the confirmation-link template using `{{ .ConfirmationURL }}`.
- Do not replace it with `{{ .Token }}`; that would be a numeric OTP template and would not match this app's link-based flow.

## Email delivery limitation

Supabase's built-in email service is intended for limited testing. Its recipient restrictions and low shared rate limit make it unsuitable for sending confirmation messages to a small team of external café users as a dependable production service.

Before inviting the 5–6 real users, configure a custom SMTP provider (or a supported Send Email Auth Hook) and send a real test email to an address outside the Supabase organization. SMTP credentials must be entered in the Supabase Dashboard and must never be committed to this repository or sent in chat.

Automatic workspace invitation emails are disabled in this build. Managers can share the one-time invitation code with the invited staff member through a separate channel. The invited person registers with the same email address the manager invited.

## Verification checklist

- Open the production URL and create a test manager account using an email address not already registered.
- Confirm that the email contains a confirmation link.
- Open the link and confirm that Rotaboard returns to the production URL and creates the manager workspace once.
- Sign out and sign in again with the same email and password.
- Create one staff invitation, register the invited staff member with the invited email, confirm the email link, and verify that the member joins the correct workspace.
- Test **Forgot password?**, open the recovery link, set a new password, and verify that the new password works.
- Repeat the workflow with the intended 5–6 team accounts before treating the app as ready for real work.

Do not share passwords, confirmation links, or recovery links with anyone.
