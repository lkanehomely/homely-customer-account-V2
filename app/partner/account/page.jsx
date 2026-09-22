"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { P, PRADIUS, PFONT } from "@/lib/partnerTheme";
import { Card, Tag, H, Eyebrow, Muted, Button, fmtDate } from "@/components/partner/kit";
import { currentUser, signOut, setPassword } from "@/lib/session";
import { getPartnerContext, PARTNER_TYPE_LABEL } from "@/lib/partners";

export default function PartnerAccount() {
  const router = useRouter();
  const [ctx, setCtx] = useState(null);
  const [user, setUser] = useState(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwMsg, setPwMsg] = useState(null);
  const [pwErr, setPwErr] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { getPartnerContext().then(setCtx); currentUser().then(setUser); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;
  const { partner } = ctx;

  const savePassword = async () => {
    setPwErr(null); setPwMsg(null);
    if (pw.length < 8) { setPwErr("Use at least 8 characters."); return; }
    if (pw !== pw2) { setPwErr("Passwords don't match."); return; }
    setBusy(true);
    try {
      const { ok, error } = await setPassword(pw);
      if (!ok) { setPwErr(error || "Couldn't update your password."); return; }
      setPwMsg("Password updated."); setPw(""); setPw2("");
    } finally { setBusy(false); }
  };

  return (
    <div style={{ maxWidth: 760 }}>
      <Eyebrow>Account</Eyebrow>
      <H size={30} as="h1" style={{ margin: "8px 0 20px" }}>Account</H>

      <Card style={{ marginBottom: 16, display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ width: 54, height: 54, borderRadius: PRADIUS.sm, background: P.greenDark, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 18, fontFamily: PFONT }}>
          {(partner?.name || "P").split(" ").map((w) => w[0]).slice(0, 2).join("")}
        </div>
        <div>
          <H size={20}>{partner?.name}</H>
          <div style={{ marginTop: 5 }}><Tag tone="green">{PARTNER_TYPE_LABEL[partner?.type] || "Partner"}</Tag></div>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }} className="pt-acct">
        <Card>
          <Eyebrow color={P.muted}>Company details</Eyebrow>
          <div style={{ marginTop: 12 }}>
            <Field label="Registered name" value={partner?.company || partner?.name} />
            <Field label="Company reg." value={partner?.companyReg} />
            <Field label="Registered address" value={partner?.address} />
            <Field label="Phone" value={partner?.phone} last />
          </div>
        </Card>
        <Card>
          <Eyebrow color={P.muted}>Contact & relationship</Eyebrow>
          <div style={{ marginTop: 12 }}>
            <Field label="Primary contact" value={partner?.contact} />
            <Field label="Contact email" value={partner?.email} />
            <Field label="Signed in as" value={user?.email} />
            <Field label="Relationship manager" value={`${partner?.relationshipManager || "—"}`} />
            <Field label="Partner since" value={fmtDate(partner?.since)} last />
          </div>
        </Card>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Eyebrow color={P.muted}>Change password</Eyebrow>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 12, alignItems: "flex-end" }}>
          <label style={{ flex: 1, minWidth: 200 }}>
            <span style={lbl}>New password</span>
            <input type="password" style={inp} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
          </label>
          <label style={{ flex: 1, minWidth: 200 }}>
            <span style={lbl}>Confirm password</span>
            <input type="password" style={inp} value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
          </label>
          <Button onClick={savePassword} disabled={busy}>{busy ? "Saving…" : "Update"}</Button>
        </div>
        {pwMsg && <p style={{ color: P.greenDeep, fontSize: 12.5, marginTop: 12, marginBottom: 0 }}>{pwMsg}</p>}
        {pwErr && <p style={{ color: P.red, fontSize: 12.5, marginTop: 12, marginBottom: 0 }}>{pwErr}</p>}
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <Eyebrow color={P.muted}>Company & contact changes</Eyebrow>
        <Muted style={{ margin: "8px 0 14px" }}>
          To update your company or contact details, or add a team member to this portal, contact {partner?.relationshipManager || "your relationship manager"}.
        </Muted>
        <Button variant="ghost" href={`mailto:${partner?.rmEmail || "partners@ownhomely.com"}`}>Contact {partner?.relationshipManager || "Homely"}</Button>
      </Card>

      <Button variant="danger" onClick={async () => { await signOut(); router.replace("/login"); }}>Sign out</Button>

      <style>{`@media (max-width: 720px){ .pt-acct { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Field({ label, value, last }) {
  return (
    <div style={{ padding: "9px 0", borderBottom: last ? "none" : `1px solid ${P.lineSoft}` }}>
      <div style={{ fontSize: 11, color: P.muted }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 500, color: P.ink, marginTop: 3 }}>{value || "—"}</div>
    </div>
  );
}

const lbl = { fontSize: 12, fontWeight: 600, color: P.body, marginBottom: 5, display: "block" };
const inp = { width: "100%", padding: "10px 12px", borderRadius: PRADIUS.sm, border: `1px solid ${P.line}`, fontSize: 14, fontFamily: PFONT, color: P.ink, background: "#fff", boxSizing: "border-box" };
