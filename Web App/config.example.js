/* Rotaboard buyer configuration example.
 * Copy this file to config.js in the Web App folder, then enter your own Supabase values.
 * Use only a publishable key (or legacy anon key). Never use admin/secret keys here.
 */
window.ROTABOARD_CONFIG = {
  supabaseUrl: 'YOUR_SUPABASE_URL',
  supabaseAnonKey: 'YOUR_SUPABASE_ANON_KEY', // publishable key is also accepted
  authMode: 'link', // 'link' or 'otp'
  invitationEmailEnabled: false // true only after the optional Edge Function is deployed and configured
};
