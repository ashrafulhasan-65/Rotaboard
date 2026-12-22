import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const configuredAppUrl = (Deno.env.get("APP_BASE_URL") ?? "").trim();
let appUrl: URL | null = null;
try {
  const parsed = new URL(configuredAppUrl);
  if (parsed.protocol === "https:" && !parsed.username && !parsed.password) appUrl = parsed;
} catch { /* configuration is validated for each request below */ }
const allowedOrigin = appUrl?.origin ?? "";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Vary": "Origin",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch] ?? ch);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const origin = req.headers.get("Origin");
  if (!allowedOrigin) return json({ error: "APP_BASE_URL must be a valid HTTPS URL" }, 503);
  if (origin && origin !== allowedOrigin) return json({ error: "Origin is not allowed" }, 403);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Sign in required" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const keyMap = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  let publishableKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  if (keyMap) {
    try { publishableKey = JSON.parse(keyMap).default ?? publishableKey; }
    catch { return json({ error: "Supabase publishable-key configuration is invalid" }, 500); }
  }
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const emailFrom = Deno.env.get("EMAIL_FROM");
  if (!supabaseUrl || !publishableKey) return json({ error: "Supabase function environment is incomplete" }, 500);
  if (!resendKey || !emailFrom) return json({ error: "Invitation email is not configured. Contact the workspace administrator." }, 503);

  try {
    const supabase = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) return json({ error: "Invalid or expired session" }, 401);

    const body = await req.json();
    const workspaceId = String(body.workspace_id ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const role = body.role === "manager" ? "manager" : body.role === "staff" ? "staff" : null;
    const jobTitle = String(body.job_title ?? "Staff").trim().slice(0, 80) || "Staff";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(workspaceId)
      || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || !role) {
      return json({ error: "A valid workspace, email address, and invitation role are required" }, 400);
    }

    // Read the workspace before issuing a token so a failed lookup cannot leave an unused invite.
    const { data: workspace, error: workspaceError } = await supabase
      .from("workspaces").select("name").eq("id", workspaceId).single();
    if (workspaceError) return json({ error: "Workspace was not found or you do not have access to it" }, 404);

    // The database RPC verifies manager/owner authorization and stores only a token hash.
    const { data: inviteCode, error: inviteError } = await supabase.rpc("create_workspace_invite", {
      p_workspace_id: workspaceId,
      p_email: email,
      p_role: role,
      p_job_title: jobTitle,
    });
    if (inviteError) return json({ error: inviteError.message }, 403);

    const joinUrl = appUrl!.toString().replace(/\/$/, "");
    const safeName = escapeHtml(workspace.name);
    const safeEmail = escapeHtml(email);
    const safeCode = escapeHtml(String(inviteCode));
    const safeRole = escapeHtml(role);
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: emailFrom,
        to: [email],
        subject: `You're invited to join ${workspace.name} on Rotaboard`,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033;line-height:1.6"><h2>You're invited to Rotaboard</h2><p>You have been invited to join <strong>${safeName}</strong> as <strong>${safeRole}</strong>.</p><p>Sign in or create an account using <strong>${safeEmail}</strong>, then enter this one-time invitation code:</p><div style="font-size:22px;font-weight:700;letter-spacing:2px;padding:16px;background:#f2f5fb;border-radius:10px;text-align:center">${safeCode}</div><p>This code expires in 7 days and can only be used once.</p><p><a href="${escapeHtml(joinUrl)}" style="display:inline-block;padding:12px 18px;background:#315ee8;color:#fff;text-decoration:none;border-radius:8px">Open Rotaboard</a></p><p>If you were not expecting this invitation, you can ignore this email.</p></div>`,
      }),
    });
    if (!resendResponse.ok) {
      const detail = await resendResponse.text();
      console.error("Resend delivery failed", { status: resendResponse.status, detail: detail.slice(0, 500) });
      return json({ error: "Email provider could not send the invitation. Retry to issue a fresh invitation." }, 502);
    }

    return json({ ok: true, email_sent: true, invited_email: email, expires_in_days: 7 });
  } catch (error) {
    console.error("send-workspace-invite failed", error);
    return json({ error: "Invitation email could not be sent" }, 500);
  }
});
