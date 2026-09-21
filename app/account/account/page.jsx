"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, Button, Pill, H, Muted, Eyebrow } from "@/components/ui/kit";
import Modal from "@/components/Modal";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";
import { signOut, setPassword } from "@/lib/session";
import { loadProfile, saveProfile, fullName, initials } from "@/lib/profile";
import { ADVISOR } from "@/lib/data/messages";

export default function AccountPage() {
  const router = useRouter();
  const [p, setP] = useState(null);
  const [saved, setSaved] = useState("");
  const [closeOpen, setCloseOpen] = useState(false);

  useEffect(() => { loadProfile().then(setP); }, []);
  if (!p) return null;

  const set = (patch) => setP((prev) => ({ ...prev, ...patch }));
  const flash = (section) => { setSaved(section); setTimeout(() => setSaved((s) => (s === section ? "" : s)), 2200); };
  const save = async (section) => { const next = await saveProfile(p); if (next) setP(next); flash(section); };

  const memberSince = p.memberSince
    ? new Date(p.memberSince).toLocaleDateString("en-IE", { month: "long", year: "numeric" })
    : "—";

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Account</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4, marginBottom: 18 }}>Account</H>

      {/* Profile summary */}
      <Card style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <div style={{ width: 56, height: 56, borderRadius: 999, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 20 }}>{initials(p)}</div>
        <div style={{ flex: 1, minWidth: 180 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, color: C.navy }}>{fullName(p)}</div>
          <Muted size={13}>{p.email} · member since {memberSince}</Muted>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.greenTint, borderRadius: RADIUS.md, padding: "8px 12px" }}>
          <div style={{ width: 34, height: 34, borderRadius: 999, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 12 }}>{ADVISOR.initials}</div>
          <div style={{ lineHeight: 1.25 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: C.ink }}>{ADVISOR.name}</div>
            <Link href="/account/messages" style={{ fontSize: 11.5, color: C.green, fontWeight: 600, textDecoration: "none" }}>Message advisor →</Link>
          </div>
        </div>
      </Card>

      {/* Personal details */}
      <Section title="Personal details" saved={saved === "personal"} onSave={() => save("personal")}
        note="These details are shared with your Homely application — keeping them current keeps your application accurate.">
        <Row>
          <Field label="First name" value={p.firstName} onChange={(v) => set({ firstName: v })} />
          <Field label="Last name" value={p.lastName} onChange={(v) => set({ lastName: v })} />
        </Row>
        <Row>
          <Field label="Date of birth" type="date" value={p.dob} onChange={(v) => set({ dob: v })} />
          <Field label="Phone" type="tel" value={p.phone} onChange={(v) => set({ phone: v })} />
        </Row>
        <Field label="Email" type="email" value={p.email} onChange={(v) => set({ email: v })} />
      </Section>

      {/* Address */}
      <Section title="Current address" saved={saved === "address"} onSave={() => save("address")}>
        <Field label="Address" value={p.addressLine1} onChange={(v) => set({ addressLine1: v })} />
        <Row>
          <Field label="Town / city" value={p.addressCity} onChange={(v) => set({ addressCity: v })} />
          <Field label="County" value={p.addressCounty} onChange={(v) => set({ addressCounty: v })} />
        </Row>
        <Field label="Eircode" value={p.eircode} onChange={(v) => set({ eircode: v })} />
      </Section>

      {/* Co-applicant */}
      <Section title="Co-applicant" saved={saved === "co"} onSave={() => save("co")}
        note="Applying with a partner? Add them here — their income can count towards your application.">
        <Row>
          <Field label="Full name" value={p.coApplicant.name} onChange={(v) => set({ coApplicant: { ...p.coApplicant, name: v } })} placeholder="Add a co-applicant" />
          <Field label="Email" type="email" value={p.coApplicant.email} onChange={(v) => set({ coApplicant: { ...p.coApplicant, email: v } })} placeholder="Optional" />
        </Row>
      </Section>

      {/* Security */}
      <SecuritySection />

      {/* Notifications */}
      <Section title="Notifications" saved={saved === "notif"} onSave={() => save("notif")}>
        {[
          ["paymentReminders", "Payment reminders"],
          ["journeyUpdates", "Journey & application updates"],
          ["newHomes", "New homes matching my budget"],
          ["newsletter", "Homely newsletter"],
        ].map(([key, label]) => (
          <Toggle key={key} label={label} checked={p.comms[key]} onChange={(v) => set({ comms: { ...p.comms, [key]: v } })} />
        ))}
        <div style={{ borderTop: `1px solid ${C.lineSoft}`, marginTop: 10, paddingTop: 12 }}>
          <Muted size={12} style={{ marginBottom: 8 }}>How should we reach you?</Muted>
          <div style={{ display: "flex", gap: 18 }}>
            <Toggle inline label="Email" checked={p.channels.email} onChange={(v) => set({ channels: { ...p.channels, email: v } })} />
            <Toggle inline label="SMS" checked={p.channels.sms} onChange={(v) => set({ channels: { ...p.channels, sms: v } })} />
          </div>
        </div>
      </Section>

      {/* Data & privacy */}
      <Card style={{ marginBottom: 16 }}>
        <H size={17} style={{ marginBottom: 4 }}>Data & privacy</H>
        <Muted size={13} style={{ marginBottom: 14 }}>You control your data. Requests are handled in line with Irish GDPR.</Muted>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button variant="ghost" size="sm" onClick={() => flash("data")}>Download my data</Button>
          <Button variant="ghost" size="sm" onClick={() => setCloseOpen(true)}>Close my account</Button>
        </div>
        {saved === "data" && <Muted size={12} style={{ marginTop: 10, color: C.green }}>✓ We'll email your data export shortly.</Muted>}
      </Card>

      {/* Sign out */}
      <Card style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>Sign out</div>
          <Muted size={12.5}>You'll need to sign in again to see your account.</Muted>
        </div>
        <Button variant="ghost" onClick={async () => { await signOut(); router.replace("/login"); }}>Sign out</Button>
      </Card>

      {/* Close account modal */}
      <Modal open={closeOpen} onClose={() => setCloseOpen(false)} icon="⚠️" title="Close your account?"
        actions={[
          <Button key="req" variant="primary" onClick={() => { setCloseOpen(false); flash("data"); }}>Request closure</Button>,
          <Button key="cancel" variant="ghost" onClick={() => setCloseOpen(false)}>Keep my account</Button>,
        ]}>
        Closing your account withdraws any active application and can't be undone here. Our team
        will contact you to confirm before anything is removed. Would you like to request closure?
      </Modal>
    </div>
  );
}

// ── Security (its own state so it doesn't touch the profile) ──────────────────
// Set or change the password. No "current password" needed — the signed-in
// session authorises the change, which also lets customers who arrived via a
// magic link add a password for the first time.
function SecuritySection() {
  const [nw, setNw] = useState("");
  const [conf, setConf] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const valid = nw.length >= 8 && nw === conf && !busy;

  const submit = async () => {
    setErr(null); setBusy(true);
    try {
      const { ok: done, error } = await setPassword(nw);
      if (!done) { setErr(error || "Couldn't update your password."); return; }
      setOk(true); setNw(""); setConf("");
      setTimeout(() => setOk(false), 2500);
    } finally { setBusy(false); }
  };

  return (
    <Card style={{ marginBottom: 16 }}>
      <H size={17} style={{ marginBottom: 4 }}>Password</H>
      <Muted size={12.5} style={{ marginBottom: 14 }}>
        Set a password so you can sign in directly next time — handy if you got here from a magic link.
      </Muted>
      <Row>
        <Field label="New password" type="password" value={nw} onChange={setNw} hint="At least 8 characters" />
        <Field label="Confirm new password" type="password" value={conf} onChange={setConf} />
      </Row>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
        <Button variant="primary" size="sm" disabled={!valid} onClick={submit}>{busy ? "Saving…" : "Set password"}</Button>
        {ok && <Muted size={12} style={{ color: C.green }}>✓ Password set</Muted>}
        {err && <Muted size={12} style={{ color: C.danger }}>{err}</Muted>}
      </div>
      {DEMO_MODE && <Muted size={11} style={{ marginTop: 10 }}>Demo — not wired to real auth.</Muted>}
    </Card>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────
function Section({ title, note, children, onSave, saved }) {
  return (
    <Card style={{ marginBottom: 16 }}>
      <H size={17} style={{ marginBottom: note ? 4 : 12 }}>{title}</H>
      {note && <Muted size={12.5} style={{ marginBottom: 14 }}>{note}</Muted>}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 16 }}>
        <Button variant="primary" size="sm" onClick={onSave}>Save changes</Button>
        {saved && <Muted size={12} style={{ color: C.green }}>✓ Saved</Muted>}
      </div>
    </Card>
  );
}

function Row({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="hm-field-row">{children}</div>;
}

function Field({ label, value, onChange, type = "text", placeholder, hint }) {
  return (
    <label style={{ display: "block" }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: C.body, display: "block", marginBottom: 5 }}>{label}</span>
      <input
        type={type}
        value={value || ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", padding: "10px 12px", borderRadius: RADIUS.md, border: `1px solid ${C.line}`, fontFamily: FONT, fontSize: 13.5, color: C.ink, background: "#fff" }}
      />
      {hint && <span style={{ fontSize: 11, color: C.muted, marginTop: 4, display: "block" }}>{hint}</span>}
    </label>
  );
}

function Toggle({ label, sub, checked, onChange, inline }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: inline ? "flex-start" : "space-between", padding: inline ? 0 : "7px 0", cursor: "pointer" }}>
      <span>
        <span style={{ fontSize: 13.5, color: C.ink }}>{label}</span>
        {sub && <span style={{ display: "block", fontSize: 11.5, color: C.muted }}>{sub}</span>}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        style={{ width: 40, height: 23, borderRadius: 999, border: "none", cursor: "pointer", background: checked ? C.green : C.line, position: "relative", transition: "background .15s ease", flexShrink: 0 }}>
        <span style={{ position: "absolute", top: 2.5, left: checked ? 20 : 2.5, width: 18, height: 18, borderRadius: 999, background: "#fff", transition: "left .15s ease", boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }} />
      </button>
    </label>
  );
}
