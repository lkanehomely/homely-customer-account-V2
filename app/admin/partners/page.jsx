"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/kit";
import Modal from "@/components/Modal";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { getPartners, invitePartner, PARTNER_TYPES, PARTNER_TYPE_LABEL } from "@/lib/partnersAdmin";

const euro = (n) => (n ? "€" + Math.round(n).toLocaleString("en-IE") : "—");
const TYPE_TONE = { capital: { bg: "#E4F2EA", fg: "#2E5A42" }, development: { bg: "#E6EFF9", fg: "#2E6BB8" }, investor: { bg: "#FBF0DA", fg: "#8A6D1F" } };

export default function AdminPartnersPage() {
  const [partners, setPartners] = useState(null);
  const [q, setQ] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", type: "capital", contact: "", email: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(null);

  const refresh = () => getPartners().then(setPartners);
  useEffect(() => { refresh(); }, []);

  const openAdd = () => { setForm({ name: "", type: "capital", contact: "", email: "" }); setErr(null); setSent(null); setAddOpen(true); };
  const submit = async () => {
    setErr(null); setBusy(true);
    try {
      const { ok, error } = await invitePartner(form);
      if (!ok) { setErr(error || "Couldn't invite the partner."); return; }
      setSent(form.email.trim().toLowerCase());
      setAddOpen(false); refresh();
    } finally { setBusy(false); }
  };

  const filtered = useMemo(() => (partners || []).filter((p) =>
    !q || `${p.name} ${p.email} ${p.contact}`.toLowerCase().includes(q.toLowerCase())), [partners, q]);

  const totalCommitted = (partners || []).reduce((a, p) => a + (p.committed || 0), 0);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.green }}>Programme</div>
          <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: C.navy, margin: "4px 0 0" }}>Investor & development partners</h1>
        </div>
        <Button variant="primary" size="sm" onClick={openAdd}>+ Add partner</Button>
      </div>

      {sent && (
        <div style={{ background: C.greenTint, border: `1px solid #CFE1D4`, color: C.greenDark, borderRadius: RADIUS.md, padding: "10px 14px", fontSize: 13, marginBottom: 16 }}>
          Invite sent to <strong>{sent}</strong>. Once they sign in, run <code>supabase/grant-partner.sql</code> to grant the partner role and they&apos;ll land in the partner portal.
        </div>
      )}

      <Modal open={addOpen} onClose={() => !busy && setAddOpen(false)} title="Add a partner" maxWidth={460}
        actions={<>
          <Button variant="ghost" size="sm" onClick={() => setAddOpen(false)} disabled={busy}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={submit} disabled={busy}>{busy ? "Sending…" : "Create & invite"}</Button>
        </>}>
        <p style={{ margin: "0 0 14px", fontSize: 13.5, color: C.muted, lineHeight: 1.5 }}>
          Creates the partner and emails a magic link into the partner portal. Grant the partner role afterwards to unlock access.
        </p>
        <label style={{ display: "block", marginBottom: 12 }}>
          <span style={lbl}>Partner / fund name</span>
          <input style={inp} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Clorte Capital" />
        </label>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <label style={{ flex: 1 }}>
            <span style={lbl}>Type</span>
            <select style={inp} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {PARTNER_TYPES.map((t) => <option key={t} value={t}>{PARTNER_TYPE_LABEL[t]}</option>)}
            </select>
          </label>
          <label style={{ flex: 1 }}>
            <span style={lbl}>Primary contact</span>
            <input style={inp} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Rónán Clorte" />
          </label>
        </div>
        <label style={{ display: "block" }}>
          <span style={lbl}>Email</span>
          <input style={inp} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ronan@clorte.ie"
            onKeyDown={(e) => { if (e.key === "Enter" && !busy) submit(); }} />
        </label>
        {err && <p style={{ color: C.danger, fontSize: 12.5, background: C.dangerTint, border: "1px solid #F0C3BC", borderRadius: 8, padding: "8px 11px", marginTop: 10 }}>{err}</p>}
      </Modal>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 18 }}>
        <SummaryTile label="Partners" value={(partners || []).length} />
        <SummaryTile label="Capital committed" value={euro(totalCommitted)} />
        <SummaryTile label="Capital partners" value={(partners || []).filter((p) => p.type === "capital").length} />
        <SummaryTile label="Development partners" value={(partners || []).filter((p) => p.type === "development").length} />
      </div>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search partners…"
        style={{ width: "100%", maxWidth: 360, padding: "9px 13px", borderRadius: RADIUS.md, border: "1px solid #DDDEDF", fontFamily: FONT, fontSize: 13.5, background: "#fff", marginBottom: 14, boxSizing: "border-box" }} />

      <div style={{ overflowX: "auto", background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg }}>
        <div style={{ minWidth: 680 }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1.1fr 1.4fr 1fr 1fr", gap: 12, padding: "12px 16px", borderBottom: "1px solid #EDEEEF", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: C.muted }}>
            <span>Partner</span><span>Type</span><span>Contact</span><span>Developments</span><span>Committed</span>
          </div>
          {(filtered || []).map((p) => {
            const tone = TYPE_TONE[p.type] || TYPE_TONE.investor;
            return (
              <Link key={p.id} href={`/admin/partners/${p.id}`} style={{ display: "grid", gridTemplateColumns: "2fr 1.1fr 1.4fr 1fr 1fr", gap: 12, padding: "13px 16px", borderBottom: "1px solid #F1F2F3", textDecoration: "none", color: C.ink, alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: C.navy }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{p.email}</div>
                </div>
                <span><span style={{ background: tone.bg, color: tone.fg, fontSize: 11.5, fontWeight: 600, padding: "3px 9px", borderRadius: 999 }}>{PARTNER_TYPE_LABEL[p.type]}</span></span>
                <span style={{ fontSize: 13, color: C.body }}>{p.contact || "—"}</span>
                <span style={{ fontSize: 13, color: C.body }}>{p.propertyCount}</span>
                <span style={{ fontSize: 13, color: C.ink, fontWeight: 600 }}>{euro(p.committed)}</span>
              </Link>
            );
          })}
          {partners && filtered.length === 0 && <div style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13.5 }}>No partners match.</div>}
          {!partners && <div style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13.5 }}>Loading…</div>}
        </div>
      </div>
    </div>
  );
}

function SummaryTile({ label, value }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.md, padding: "12px 14px" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.navy }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted }}>{label}</div>
    </div>
  );
}

const lbl = { fontSize: 12, fontWeight: 600, color: C.body, marginBottom: 5, display: "block" };
const inp = { width: "100%", padding: "9px 11px", borderRadius: RADIUS.md, border: `1px solid ${C.line}`, fontSize: 13.5, fontFamily: FONT, color: C.ink, background: "#fff", boxSizing: "border-box" };
