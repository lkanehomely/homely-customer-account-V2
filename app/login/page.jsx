"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/brand/Logo";
import { Button, Card } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";
import { currentUser, signInWithPassword, signUpWithPassword } from "@/lib/session";

// ── Login / create account ───────────────────────────────────────────────────
// The screen the site's "Log in" button points at. Backed by the session facade
// (lib/session.js): real Supabase auth when SUPABASE_ENABLED, else the demo stub
// (any details take you in). Same code path either way.

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("signin"); // "signin" | "create"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    currentUser().then((u) => { if (u) router.replace(u.isStaff ? "/admin" : "/account"); });
  }, [router]);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      if (mode === "signin") {
        const { ok, error } = await signInWithPassword(email, password);
        if (!ok) { setError(error || "Couldn't sign in — check your details."); return; }
        // Staff land in the back-office; customers in their account.
        const u = await currentUser();
        router.replace(u?.isStaff ? "/admin" : "/account");
      } else {
        const [first, ...rest] = name.trim().split(" ");
        const { ok, error, needsConfirm } = await signUpWithPassword(email, password, {
          first_name: first || "",
          last_name: rest.join(" "),
        });
        if (!ok) { setError(error || "Couldn't create your account."); return; }
        if (needsConfirm) { setNotice("Check your email to confirm your account, then sign in."); setMode("signin"); return; }
        router.replace("/account");
      }
    } finally {
      setPending(false);
    }
  };

  const field = {
    width: "100%",
    padding: "11px 13px",
    borderRadius: RADIUS.md,
    border: `1px solid ${C.line}`,
    fontSize: 14.5,
    fontFamily: FONT,
    color: C.ink,
    background: "#fff",
  };
  const labelSt = { fontSize: 12.5, fontWeight: 600, color: C.body, marginBottom: 6, display: "block" };

  return (
    <div style={{ minHeight: "100vh", background: C.paper, fontFamily: FONT, display: "grid", placeItems: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <Logo height={26} />
        </div>
        <Card pad={24}>
          <h1 style={{ margin: "0 0 4px", fontFamily: FONT_DISPLAY, fontSize: 22, color: C.navy, fontWeight: 600, letterSpacing: "-0.01em" }}>
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ margin: "0 0 20px", color: C.muted, fontSize: 13.5, lineHeight: 1.5 }}>
            {mode === "signin"
              ? "Sign in to upload documents, track your journey, and manage your homes."
              : "One account for your whole journey — from applying to owning."}
          </p>

          <form onSubmit={submit}>
            {mode === "create" && (
              <div style={{ marginBottom: 14 }}>
                <label style={labelSt} htmlFor="name">Full name</label>
                <input id="name" style={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Sarah Ryan" />
              </div>
            )}
            <div style={{ marginBottom: 14 }}>
              <label style={labelSt} htmlFor="email">Email</label>
              <input id="email" type="email" style={field} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={labelSt} htmlFor="password">Password</label>
              <input id="password" type="password" style={field} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete={mode === "signin" ? "current-password" : "new-password"} />
              {DEMO_MODE && (
                <p style={{ margin: "8px 0 0", fontSize: 11.5, color: C.muted }}>
                  Demo only — no real sign-in. Any details take you into the account.
                </p>
              )}
            </div>
            {error && (
              <p style={{ margin: "0 0 12px", fontSize: 12.5, color: C.coralInk, background: C.coralSoft, border: `1px solid #F0C3C7`, borderRadius: RADIUS.sm, padding: "8px 11px" }}>{error}</p>
            )}
            {notice && (
              <p style={{ margin: "0 0 12px", fontSize: 12.5, color: C.green, background: C.greenTint, border: `1px solid #CFE1D4`, borderRadius: RADIUS.sm, padding: "8px 11px" }}>{notice}</p>
            )}
            <Button type="submit" variant="primary" full disabled={pending}>
              {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div style={{ marginTop: 16, textAlign: "center", fontSize: 13, color: C.muted }}>
            {mode === "signin" ? "New to Homely? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "create" : "signin")}
              style={{ background: "none", border: "none", color: C.green, fontWeight: 600, cursor: "pointer", fontFamily: FONT, fontSize: 13 }}
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </div>
        </Card>
        <p style={{ textAlign: "center", marginTop: 16, fontSize: 12 }}>
          <a href="https://ownhomely.com" style={{ color: C.muted }}>← Back to ownhomely.com</a>
        </p>
      </div>
    </div>
  );
}
