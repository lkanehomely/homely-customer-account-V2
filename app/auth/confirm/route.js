// Auth callback for email links (magic link / invite / recovery / signup).
// Completes the link by establishing a session, then redirects into the app.
//
// Handles both link styles:
//   • token_hash + type  → verifyOtp  (cross-device safe: works when the person
//                           clicks the link on a different device than the one
//                           that generated it, e.g. a staff-sent invite). This
//                           needs the email template to use {{ .TokenHash }}.
//   • code               → exchangeCodeForSession (PKCE; same-browser only, the
//                           default template style).
// The route is outside the middleware matcher, so the gate won't intercept it.
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyAccountOpened } from "@/lib/notify/slack";

// A friendly "how they got in" label for the Slack alert, by link type.
const METHOD_BY_TYPE = {
  magiclink: "magic link",
  invite: "invite",
  signup: "sign-up link",
  recovery: "password recovery",
};

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/account";

  const supabase = await createClient();
  let error = null;

  if (tokenHash && type) {
    ({ error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash }));
  } else if (code) {
    ({ error } = await supabase.auth.exchangeCodeForSession(code));
  } else {
    error = { message: "missing_token" };
  }

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=link_expired`);
  }

  // Session is established, alert the team that an account was opened. Recovery
  // links are excluded: landing on a reset page isn't "opening" the account.
  if (type !== "recovery") {
    const { data } = await supabase.auth.getUser();
    await notifyAccountOpened(data?.user, { method: METHOD_BY_TYPE[type] || "magic link" });
  }

  // New magic-link/invite users have no password yet, nudge them to set one.
  const dest = next.startsWith("/") ? next : "/account";
  return NextResponse.redirect(`${origin}${dest}`);
}
