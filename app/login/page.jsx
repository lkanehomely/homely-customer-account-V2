"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/brand/Logo";
import { Card } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { P } from "@/lib/partnerTheme";
import { DEMO_MODE } from "@/lib/demo";
import { currentUser, signInWithPassword, signUpWithPassword } from "@/lib/session";

// ── Login / create account ───────────────────────────────────────────────────
// The screen the site's "Log in" button points at. It serves BOTH audiences
// through one door:
//   • Applicants, the customer account (apply, documents, journey, homes).
//   • Partners, the investor / development-partner portal (portfolio, progress,
//               payments, milestones).
// A segmented toggle switches the copy and context; both share the one Homely
// brand palette (navy wordmark, green actions) and the same Supabase auth. Where
// you land is decided
// by your actual role, a partner always lands in /partner, staff in /admin,
// everyone else in /account, so the two experiences run in tandem yet stay
// completely separate. Partner access is invitation-only (provisioned by staff
// in the back-office), so the partner tab has no self sign-up.

function destinationFor(u) {
  if (!u) return "/login";
  if (u.isPartner) return "/partner";
  if (u.isStaff) return "/admin";
  return "/account";
}

export default function LoginPage() {
  const router = useRouter();
  const [portal, setPortal] = useState("applicant"); // "applicant" | "partner"
  const [mode, setMode] = useState("signin"); // "signin" | "create"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const isPartner = portal === "partner";
  const brand = isPartner ? P.green : C.green;
  const paper = isPartner ? P.paper : C.paper;
  const ink = isPartner ? P.ink : C.navy;
  const bodyCol = isPartner ? P.body : C.body;
  const mutedCol = isPartner ? P.muted : C.muted;
  const lineCol = isPartner ? P.line : C.line;

  useEffect(() => {
    currentUser().then((u) => { if (u) router.replace(destinationFor(u)); });
  }, [router]);

  const switchPortal = (next) => {
    if (next === portal) return;
    setPortal(next);
    setMode("signin");
    setError(null);
    setNotice(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      if (mode === "signin") {
        try { sessionStorage.setItem("homely_login_method", "password"); } catch {}
        const { ok, error } = await signInWithPassword(email, password);
        if (!ok) { setError(error || "Couldn't sign in, check your details."); return; }
        const u = await currentUser();
        router.replace(destinationFor(u)); // land by role, whichever tab was used
      } else {
        try { sessionStorage.setItem("homely_login_method", "signup"); } catch {}
        const { ok, error, needsConfirm } = await signUpWithPassword(email, password, {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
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
    width: "100%", padding: "11px 13px", borderRadius: RADIUS.md,
    border: `1px solid ${lineCol}`, fontSize: 14.5, fontFamily: FONT,
    color: ink, background: "#fff", boxSizing: "border-box",
  };
  const labelSt = { fontSize: 12.5, fontWeight: 600, color: bodyCol, marginBottom: 6, display: "block" };

  const tab = (key, label) => {
    const active = portal === key;
    const activeBg = key === "partner" ? P.green : C.green;
    return (
      <button type="button" onClick={() => switchPortal(key)} aria-pressed={active}
        style={{ flex: 1, padding: "9px 12px", borderRadius: 2, border: "none", cursor: "pointer",
          fontFamily: FONT, fontSize: 13, fontWeight: 600,
          background: active ? activeBg : "transparent", color: active ? "#fff" : mutedCol, transition: "all .15s ease" }}>
        {label}
      </button>
    );
  };

  return (
    <div style={{ minHeight: "100vh", background: paper, fontFamily: FONT, display: "grid", placeItems: "center", padding: 20, transition: "background .2s ease" }}>
      <div style={{ width: "100%", maxWidth: 410 }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <Logo height={26} color={isPartner ? P.navy : C.navy} />
        </div>

        {/* Applicant / Partner toggle */}
        <div style={{ display: "flex", gap: 4, padding: 4, background: "#fff", border: `1px solid ${lineCol}`, borderRadius: 2, marginBottom: 14, boxShadow: "0 1px 2px rgba(0,0,0,0.03)" }}>
          {tab("applicant", "Applicant")}
          {tab("partner", "Partner")}
        </div>

        <Card pad={24} style={isPartner ? { borderColor: P.lineSoft } : undefined}>
          {isPartner && (
            <div style={{ color: P.green, fontSize: 12.5, fontWeight: 500, marginBottom: 12 }}>
              Homely partner portal
            </div>
          )}
          <h1 style={{ margin: "0 0 4px", fontFamily: FONT_DISPLAY, fontSize: 22, color: ink, fontWeight: 650, letterSpacing: "-0.01em" }}>
            {mode === "create" ? "Create your account" : isPartner ? "Partner sign in" : "Welcome back"}
          </h1>
          <p style={{ margin: "0 0 20px", color: mutedCol, fontSize: 13.5, lineHeight: 1.5 }}>
            {isPartner
              ? "Access your portfolio under the Homely programme, track performance, income, tenant progress and milestones."
              : mode === "signin"
                ? "Sign in to upload documents, track your journey, and manage your homes."
                : "One account for your whole journey, from applying to owning."}
          </p>

          <form onSubmit={submit}>
            {mode === "create" && !isPartner && (
              <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                <div style={{ flex: 1 }}>
                  <label style={labelSt} htmlFor="firstName">First name</label>
                  <input id="firstName" style={field} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Sarah" autoComplete="given-name" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelSt} htmlFor="lastName">Last name</label>
                  <input id="lastName" style={field} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Ryan" autoComplete="family-name" />
                </div>
              </div>
            )}
            <div style={{ marginBottom: 14 }}>
              <label style={labelSt} htmlFor="email">Email</label>
              <input id="email" type="email" style={field} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={isPartner ? "you@yourfund.com" : "you@example.com"} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={labelSt} htmlFor="password">Password</label>
              <input id="password" type="password" style={field} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete={mode === "signin" ? "current-password" : "new-password"} />
              {DEMO_MODE && (
                <p style={{ margin: "8px 0 0", fontSize: 11.5, color: mutedCol }}>Demo only, no real sign-in. Any details take you in.</p>
              )}
            </div>
            {error && (
              <p style={{ margin: "0 0 12px", fontSize: 12.5, color: C.coralInk, background: C.coralSoft, border: `1px solid #F0C3C7`, borderRadius: RADIUS.sm, padding: "8px 11px" }}>{error}</p>
            )}
            {notice && (
              <p style={{ margin: "0 0 12px", fontSize: 12.5, color: isPartner ? P.greenDark : C.green, background: isPartner ? P.greenTint : C.greenTint, border: `1px solid #CFE1D4`, borderRadius: RADIUS.sm, padding: "8px 11px" }}>{notice}</p>
            )}
            <button type="submit" disabled={pending}
              style={{ width: "100%", padding: "12px 20px", borderRadius: RADIUS.pill, border: `1px solid ${brand}`, background: brand, color: "#fff",
                fontSize: 14.5, fontWeight: 600, fontFamily: FONT, cursor: pending ? "not-allowed" : "pointer", opacity: pending ? 0.6 : 1 }}>
              {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          {isPartner ? (
            <p style={{ marginTop: 16, textAlign: "center", fontSize: 12.5, color: mutedCol, lineHeight: 1.5 }}>
              Partner access is by invitation. Your Homely relationship manager sets up your login, contact them if you need access.
            </p>
          ) : (
            <div style={{ marginTop: 16, textAlign: "center", fontSize: 13, color: C.muted }}>
              {mode === "signin" ? "New to Homely? " : "Already have an account? "}
              <button type="button" onClick={() => setMode(mode === "signin" ? "create" : "signin")}
                style={{ background: "none", border: "none", color: C.green, fontWeight: 600, cursor: "pointer", fontFamily: FONT, fontSize: 13 }}>
                {mode === "signin" ? "Create an account" : "Sign in"}
              </button>
            </div>
          )}
        </Card>
        <p style={{ textAlign: "center", marginTop: 16, fontSize: 12 }}>
          <a href="https://ownhomely.com" style={{ color: mutedCol, textDecoration: "none" }}>← Back to ownhomely.com</a>
        </p>
        <p style={{ textAlign: "center", marginTop: 10, fontSize: 11.5, color: mutedCol, lineHeight: 1.55 }}>
          By continuing you agree to our{" "}
          <a href="/terms" style={{ color: isPartner ? P.greenDark : C.green, fontWeight: 600, textDecoration: "none" }}>Terms of use</a>{" "}
          and{" "}
          <a href="/privacy" style={{ color: isPartner ? P.greenDark : C.green, fontWeight: 600, textDecoration: "none" }}>Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}
