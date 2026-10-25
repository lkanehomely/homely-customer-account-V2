"use client";

// Login tracker. Mounted once in the root layout; listens to Supabase auth
// events and, when a session appears (password sign-in, new account, magic
// link, or an existing session on first page load), pings /api/track-login
// once per browser session. The server dedupes by session id and alerts the
// team on Slack, so this stays fire-and-forget and never affects the UI.
//
// Method hint: the login page sets sessionStorage "homely_login_method" to
// "password" / "signup" just before signing in; a magic-link landing shows up
// as ?code= / token_hash in the URL; anything else is "session".

import { useEffect } from "react";
import { SUPABASE_ENABLED } from "@/lib/supabase/env";

const METHOD_KEY = "homely_login_method";
const SENT_KEY = "homely_login_tracked";

function decodeSessionId(token) {
  try {
    const part = String(token || "").split(".")[1];
    let b = part.replace(/-/g, "+").replace(/_/g, "/");
    while (b.length % 4) b += "=";
    return JSON.parse(atob(b)).session_id || null;
  } catch {
    return null;
  }
}

function pickMethod() {
  let hinted = null;
  try { hinted = sessionStorage.getItem(METHOD_KEY); sessionStorage.removeItem(METHOD_KEY); } catch {}
  if (hinted === "password" || hinted === "signup") return hinted;
  const qs = new URLSearchParams(window.location.search);
  if (qs.get("code") || qs.get("token_hash") || window.location.hash.includes("access_token=")) return "link";
  return "session";
}

export default function LoginTracker() {
  useEffect(() => {
    if (!SUPABASE_ENABLED) return;
    let sub;
    let cancelled = false;

    const report = (session) => {
      const sid = decodeSessionId(session?.access_token);
      if (!sid) return;
      try {
        if (sessionStorage.getItem(SENT_KEY) === sid) return; // already reported this session in this tab
        sessionStorage.setItem(SENT_KEY, sid);
      } catch {}
      fetch("/api/track-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method: pickMethod() }),
        keepalive: true,
      }).catch(() => {});
    };

    import("@/lib/supabase/client").then(({ createClient }) => {
      if (cancelled) return;
      const supabase = createClient();
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session) report(session);
      });
      sub = data?.subscription;
    });

    return () => { cancelled = true; sub?.unsubscribe?.(); };
  }, []);

  return null;
}
