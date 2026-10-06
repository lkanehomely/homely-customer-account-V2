"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { P, PRADIUS, PFONT } from "@/lib/partnerTheme";
import { Card, Tag, H, Eyebrow, Muted, Button, fmtDate } from "@/components/partner/kit";
import { currentUser, signOut, setPassword } from "@/lib/session";
import { getPartnerContext, PARTNER_TYPE_LABEL } from "@/lib/partners";
import { applyContactOverlay, updatePartnerContact, listTeamMembers, addTeamMember, removeTeamMember, isPartnerAdmin } from "@/lib/partnerAccount";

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
  const partner = applyContactOverlay(ctx.partner);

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
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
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
            <Field label="Registered address" value={partner?.address} last />
          </div>
          <Muted size={11} style={{ marginTop: 10 }}>Email the Homely team to update your registered company details.</Muted>
        </Card>
        <ContactCard partner={partner} user={user} onSaved={(updated) => setCtx({ ...ctx, partner: { ...ctx.partner, ...updated } })} />
      </div>

      <TeamMembersCard partnerId={partner?.id} />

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
        <Eyebrow color={P.muted}>Need to update anything else?</Eyebrow>
        <Muted style={{ margin: "8px 0 14px" }}>
          To update your company details or raise anything else about your portfolio, email the Homely team.
        </Muted>
        <Button variant="ghost" href="mailto:partners@ownhomely.com">Email the Homely team</Button>
      </Card>

      <Button variant="danger" onClick={async () => { await signOut(); router.replace("/login"); }}>Sign out</Button>

      <style>{`@media (max-width: 720px){ .pt-acct { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

// ── Editable Contact card ──────────────────────────────────────────────────
function ContactCard({ partner, user, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [contact, setContact] = useState(partner?.contact || "");
  const [email, setEmail] = useState(partner?.email || "");
  const [phone, setPhone] = useState(partner?.phone || "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);

  const start = () => {
    setContact(partner?.contact || ""); setEmail(partner?.email || ""); setPhone(partner?.phone || "");
    setMsg(null); setErr(null); setEditing(true);
  };
  const save = async () => {
    setErr(null); setMsg(null); setBusy(true);
    try {
      const res = await updatePartnerContact(partner.id, { contact, email, phone });
      if (!res.ok) { setErr(res.error || "Couldn't save."); return; }
      setMsg(res.persisted === "live" ? "Saved." : "Saved locally — syncs when live.");
      onSaved && onSaved({ contact, email, phone });
      setEditing(false);
    } finally { setBusy(false); }
  };

  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Eyebrow color={P.muted}>Contact</Eyebrow>
        {!editing ? (
          <button type="button" onClick={start} style={linkBtn}>Edit</button>
        ) : (
          <button type="button" onClick={() => { setEditing(false); setErr(null); setMsg(null); }} style={linkBtn}>Cancel</button>
        )}
      </div>
      {!editing ? (
        <div style={{ marginTop: 12 }}>
          <Field label="Primary contact" value={partner?.contact} />
          <Field label="Contact email" value={partner?.email} />
          <Field label="Phone" value={partner?.phone} />
          <Field label="Signed in as" value={user?.email} />
          <Field label="Partner since" value={fmtDate(partner?.since)} last />
        </div>
      ) : (
        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
          <label><span style={lbl}>Primary contact</span><input style={inp} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Full name" /></label>
          <label><span style={lbl}>Contact email</span><input type="email" style={inp} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label>
          <label><span style={lbl}>Phone</span><input type="tel" style={inp} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+353 1 234 5678" /></label>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <Button onClick={save} disabled={busy} size="sm">{busy ? "Saving…" : "Save changes"}</Button>
          </div>
        </div>
      )}
      {msg && <p style={{ color: P.greenDeep, fontSize: 12, marginTop: 10, marginBottom: 0 }}>{msg}</p>}
      {err && <p style={{ color: P.red, fontSize: 12, marginTop: 10, marginBottom: 0 }}>{err}</p>}
    </Card>
  );
}

// ── Team members card ──────────────────────────────────────────────────────
function TeamMembersCard({ partnerId }) {
  const [members, setMembers] = useState([]);
  const [canManage, setCanManage] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const refresh = async () => setMembers(await listTeamMembers(partnerId));
  useEffect(() => { refresh(); isPartnerAdmin(partnerId).then(setCanManage); /* eslint-disable-next-line */ }, [partnerId]);

  const add = async () => {
    setErr(null); setBusy(true);
    try {
      const res = await addTeamMember(partnerId, { name, email, role });
      if (!res.ok) { setErr(res.error); return; }
      setName(""); setEmail(""); setRole("viewer"); setOpen(false); await refresh();
    } finally { setBusy(false); }
  };

  const remove = async (m) => {
    if (!confirm(`Remove ${m.name || m.email} from the team?`)) return;
    const res = await removeTeamMember(partnerId, m.id);
    if (!res.ok) { setErr(res.error || "Couldn't remove."); return; }
    await refresh();
  };

  return (
    <Card style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Eyebrow color={P.muted}>Team members</Eyebrow>
        {canManage && !open && <button type="button" onClick={() => { setOpen(true); setErr(null); }} style={linkBtn}>+ Add member</button>}
      </div>
      <Muted size={12} style={{ marginTop: 6 }}>
        Give colleagues access to this portal. New emails get a sign-in link; existing accounts link straight away.
      </Muted>

      {members.length === 0 && !open && (
        <div style={{ marginTop: 14, padding: "14px 16px", border: `1px dashed ${P.line}`, borderRadius: PRADIUS.sm, color: P.muted, fontSize: 12.5 }}>
          {canManage
            ? "No team members yet. Add your first — colleagues, your accountant, legal counsel."
            : "No team members yet. An admin on this account can add them."}
        </div>
      )}
      {members.length > 0 && (
        <div style={{ marginTop: 14 }}>
          {members.map((m, i) => (
            <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "11px 0", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: P.ink }}>{m.name || m.email}</div>
                <div style={{ fontSize: 11.5, color: P.muted }}>
                  {m.email} · {m.role}
                  {m.pending ? ` · pending invite${m.invitedAt ? ` · ${fmtDate(m.invitedAt)}` : ""}` : ""}
                </div>
              </div>
              {canManage && (
                <button type="button" onClick={() => remove(m)}
                  style={{ background: "none", border: "none", color: P.red, cursor: "pointer", fontSize: 12.5, fontWeight: 500 }}>Remove</button>
              )}
            </div>
          ))}
        </div>
      )}

      {open && canManage && (
        <div style={{ marginTop: 14, padding: 14, background: P.paper, borderRadius: PRADIUS.sm, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <label style={{ flex: 2, minWidth: 160 }}><span style={lbl}>Name</span><input style={inp} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" /></label>
            <label style={{ flex: 2, minWidth: 180 }}><span style={lbl}>Email</span><input type="email" style={inp} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label>
            <label style={{ flex: 1, minWidth: 140 }}>
              <span style={lbl}>Role</span>
              <select style={inp} value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
                <option value="accountant">Accountant</option>
                <option value="legal">Legal</option>
              </select>
            </label>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Button onClick={add} disabled={busy} size="sm">{busy ? "Adding…" : "Add member"}</Button>
            <button type="button" onClick={() => { setOpen(false); setErr(null); }} style={linkBtn}>Cancel</button>
          </div>
          {err && <p style={{ color: P.red, fontSize: 12, margin: 0 }}>{err}</p>}
        </div>
      )}
    </Card>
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
const linkBtn = { background: "none", border: "none", padding: 0, color: P.green, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: PFONT };
