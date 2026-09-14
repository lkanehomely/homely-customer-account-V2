"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/brand/Logo";
import { Button, Card } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";
import { isSignedIn, signIn } from "@/lib/data/auth";

// ── Login / create account ───────────────────────────────────────────────────
// This is the screen the site's "Log in" button will point at. It is a FRONT-END
// STUB — no real credentials are checked. Real auth is a backend seam (see
// lib/data/auth.js). We keep both "sign in" and "create account" so the flow
// reads correctly; both just set the demo auth flag and enter the account.

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("signin"); // "signin" | "create"
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    if (isSignedIn()) router.replace("/account");
  }, [router]);

  const submit = (e) => {
    e.preventDefault();
    signIn(); // TODO: replace with real auth
    router.replace("/account");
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
              <input id="password" type="password" style={field} placeholder="••••••••" />
              {DEMO_MODE && (
                <p style={{ margin: "8px 0 0", fontSize: 11.5, color: C.muted }}>
                  Demo only — no real sign-in. Any details take you into the account.
                </p>
              )}
            </div>
            <Button type="submit" variant="primary" full>
              {mode === "signin" ? "Sign in" : "Create account"}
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
          <a href="https://homely-website.vercel.app" style={{ color: C.muted }}>← Back to homely.ie</a>
        </p>
      </div>
    </div>
  );
}
