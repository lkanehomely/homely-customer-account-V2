"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { getPartner, PARTNER_TYPE_LABEL, DOC_CATEGORIES, getPartnerDocuments, uploadPartnerDocument, deletePartnerDocument } from "@/lib/partnersAdmin";
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { listTeamMembers, addTeamMember, removeTeamMember } from "@/lib/partnerAccount";
import { fmtDate } from "@/components/partner/kit";

const euro = (n) => (n ? "€" + Math.round(n).toLocaleString("en-IE") : "–");
// Units table columns: Unit · Type · Development · Rent · Option · Current · Projected
const PU_COLS = "0.8fr 1.1fr 1.3fr 0.9fr 0.9fr 1.1fr 1.1fr";

export default function AdminPartnerDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { getPartner(id).then((x) => { if (x) setP(x); else setMissing(true); }); }, [id]);

  if (missing) return <p style={{ fontFamily: FONT, color: C.muted }}>Partner not found. <Link href="/admin/partners">← All partners</Link></p>;
  if (!p) return <p style={{ fontFamily: FONT, color: C.muted }}>Loading…</p>;

  const value = (p.properties || []).reduce((a, x) => a + (x.currentValue || 0), 0);
  const income = (p.properties || []).reduce((a, x) => a + (x.incomeToDate || 0), 0);

  return (
    <div style={{ fontFamily: FONT, color: C.ink }}>
      <Link href="/admin/partners" style={{ fontSize: 13, color: C.muted, textDecoration: "none" }}>← All partners</Link>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, margin: "12px 0 20px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 2, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontFamily: FONT_DISPLAY }}>
            {p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </div>
          <div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, color: C.navy }}>{p.name}</div>
            <div style={{ fontSize: 13, color: C.muted }}>{PARTNER_TYPE_LABEL[p.type]} · {p.contact} · {p.email}</div>
          </div>
        </div>
        <a href="/partner" target="_blank" rel="noreferrer" style={{ fontSize: 12.5, fontWeight: 600, color: C.green, textDecoration: "none" }}>Preview partner portal →</a>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 20 }}>
        <Tile label="Properties" value={(p.properties || []).reduce((a, x) => a + (x.unitCount || 1), 0)} />
        <Tile label="Portfolio value" value={euro(value)} />
        <Tile label="Income to date" value={euro(income)} />
      </div>

      <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 12 }}>Properties</div>
        {(p.units || []).length === 0 ? (
          <p style={{ fontSize: 13.5, color: C.muted, margin: 0 }}>No properties assigned yet. Assign this partner to a development and add its units from the property editor.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <div style={{ minWidth: 720 }}>
              <div style={{ display: "grid", gridTemplateColumns: PU_COLS, gap: 12, padding: "10px 4px", borderBottom: "1px solid #EDEEEF", fontSize: 11, fontWeight: 700, color: C.muted }}>
                <span>Unit</span><span>Type</span><span>Development</span>
                <span style={{ textAlign: "right" }}>Rent / mo</span><span style={{ textAlign: "right" }}>Option / mo</span>
                <span style={{ textAlign: "right" }}>Current value</span><span style={{ textAlign: "right" }}>Projected value</span>
              </div>
              {(p.units || []).map((u, i) => (
                <div key={u.id || i} style={{ display: "grid", gridTemplateColumns: PU_COLS, gap: 12, padding: "11px 4px", borderBottom: "1px solid #F1F2F3", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>{u.label || "—"}</span>
                  <span style={{ fontSize: 12.5, color: C.body }}>{u.typeName || "—"}</span>
                  <Link href={`/admin/properties/${u.developmentId}`} style={{ fontSize: 12.5, color: C.green, fontWeight: 600, textDecoration: "none" }}>{u.development}</Link>
                  <span style={{ textAlign: "right", fontSize: 13, color: C.ink }}>{u.rent != null ? euro(u.rent) : "–"}</span>
                  <span style={{ textAlign: "right", fontSize: 13, color: C.ink }}>{u.option != null ? euro(u.option) : "–"}</span>
                  <span style={{ textAlign: "right", fontSize: 13, fontWeight: 600, color: C.ink }}>{u.currentValue != null ? euro(u.currentValue) : "–"}</span>
                  <span style={{ textAlign: "right", fontSize: 13, color: C.ink }}>{u.projectedValue != null ? euro(u.projectedValue) : "–"}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <TeamMembersManager partnerId={p.id} />

      <DocumentManager partnerId={p.id} properties={p.properties || []} />

      <div style={{ background: "#F1F6F2", border: "1px solid #D6E5D9", borderRadius: RADIUS.md, padding: "12px 14px", fontSize: 12.5, color: "#3B5545", lineHeight: 1.5 }}>
        To assign this partner to a property (with income terms) and link an occupier, open the property in <Link href="/admin/properties" style={{ color: C.green, fontWeight: 600 }}>Properties</Link> → the <strong>Programme assignment</strong> section.
      </div>
    </div>
  );
}

// Staff team-member manager: list + add + remove partner members.
// Calls the same RPCs as the partner-side card; staff is_staff() clears all
// authorisation checks so writes always succeed. Add fires the invite API when
// the email isn't yet a Supabase auth user.
function TeamMembersManager({ partnerId }) {
  const [members, setMembers] = useState(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("viewer");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [msg, setMsg] = useState(null);

  const refresh = async () => setMembers(await listTeamMembers(partnerId));
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [partnerId]);

  const add = async () => {
    setErr(null); setMsg(null); setBusy(true);
    try {
      const res = await addTeamMember(partnerId, { name, email, role });
      if (!res.ok) { setErr(res.error || "Couldn't add member."); return; }
      setName(""); setEmail(""); setRole("viewer"); setOpen(false);
      await refresh();
      setMsg(res.inviteNote || (res.pending ? "Invite email sent." : "Member added."));
    } finally { setBusy(false); }
  };

  const remove = async (m) => {
    if (!confirm(`Remove ${m.name || m.email} from the team?`)) return;
    const res = await removeTeamMember(partnerId, m.id);
    if (!res.ok) { setErr(res.error || "Couldn't remove."); return; }
    refresh();
  };

  return (
    <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.muted }}>Team members</div>
        {!open && <button type="button" onClick={() => { setOpen(true); setErr(null); setMsg(null); }} style={{ background: "none", border: "none", color: C.green, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: FONT }}>+ Add member</button>}
      </div>

      {members === null ? <p style={{ fontSize: 13.5, color: C.muted, margin: 0 }}>Loading…</p>
        : members.length === 0 && !open ? <p style={{ fontSize: 13.5, color: C.muted, margin: 0 }}>No team members yet. Add directors / accountants / legal counsel.</p>
        : (
          <div>
            {members.map((m, i) => (
              <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "11px 0", borderTop: i ? "1px solid #F1F2F3" : "none" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>{m.name || m.email}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>
                    {m.email} · {m.role}{m.pending ? ` · pending invite${m.invitedAt ? ` · ${fmtDate(m.invitedAt)}` : ""}` : ""}
                  </div>
                </div>
                <button type="button" onClick={() => remove(m)} style={{ background: "none", border: "none", color: "#B04A3F", cursor: "pointer", fontSize: 12.5, fontWeight: 600 }}>Remove</button>
              </div>
            ))}
          </div>
        )}

      {open && (
        <div style={{ marginTop: 12, padding: 12, background: "#FAFAFB", borderRadius: RADIUS.md, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
            <label style={{ flex: 2, minWidth: 160 }}><span style={dlbl}>Name</span><input style={dinp} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" /></label>
            <label style={{ flex: 2, minWidth: 200 }}><span style={dlbl}>Email</span><input type="email" style={dinp} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label>
            <label style={{ flex: 1, minWidth: 130 }}>
              <span style={dlbl}>Role</span>
              <select style={dinp} value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
                <option value="accountant">Accountant</option>
                <option value="legal">Legal</option>
              </select>
            </label>
            <button type="button" onClick={add} disabled={busy || !SUPABASE_ENABLED}
              style={{ background: C.green, color: "#fff", border: "none", fontSize: 13, fontWeight: 500, padding: "9px 20px", borderRadius: 2, cursor: busy || !SUPABASE_ENABLED ? "not-allowed" : "pointer", opacity: busy || !SUPABASE_ENABLED ? 0.5 : 1, fontFamily: FONT }}>
              {busy ? "Adding…" : "Add + invite"}
            </button>
            <button type="button" onClick={() => { setOpen(false); setErr(null); setMsg(null); }} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 12.5, fontWeight: 500 }}>Cancel</button>
          </div>
        </div>
      )}
      {msg && <p style={{ color: "#3B5545", fontSize: 12.5, background: "#E8F0EA", border: "1px solid #CFE1D4", borderRadius: 2, padding: "8px 11px", marginTop: 10, marginBottom: 0 }}>{msg}</p>}
      {err && <p style={{ color: "#B04A3F", fontSize: 12.5, background: "#FCE7E4", border: "1px solid #F0C3BC", borderRadius: 2, padding: "8px 11px", marginTop: 10, marginBottom: 0 }}>{err}</p>}
    </div>
  );
}

// Staff data-room manager: list + upload + remove partner documents.
function DocumentManager({ partnerId, properties }) {
  const [docs, setDocs] = useState(null);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(DOC_CATEGORIES[0]);
  const [homeId, setHomeId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const refresh = () => getPartnerDocuments(partnerId).then(setDocs);
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [partnerId]);

  const propName = (hid) => (hid ? properties.find((p) => p.id === hid)?.name || hid : "Portfolio-wide");

  const upload = async () => {
    setErr(null);
    if (!file) { setErr("Choose a file to upload."); return; }
    setBusy(true);
    try {
      const { ok, error, simulated } = await uploadPartnerDocument(partnerId, { file, title, category, homeId: homeId || null });
      if (!ok) { setErr(error || "Upload failed."); return; }
      if (simulated) { setErr("Connect Supabase with a staff login to upload real files."); return; }
      setFile(null); setTitle(""); setHomeId(""); refresh();
    } finally { setBusy(false); }
  };

  const remove = async (d) => {
    if (!confirm(`Remove "${d.title}"? This deletes the file.`)) return;
    await deletePartnerDocument(d.id, d.storagePath);
    refresh();
  };

  return (
    <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 12 }}>Data-room documents</div>

      {docs === null ? <p style={{ fontSize: 13.5, color: C.muted, margin: 0 }}>Loading…</p>
        : docs.length === 0 ? <p style={{ fontSize: 13.5, color: C.muted, margin: "0 0 14px" }}>No documents yet, upload the first below.</p>
        : (
          <div style={{ marginBottom: 14 }}>
            {docs.map((d) => (
              <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #F1F2F3" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: C.navy }}>{d.title}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{d.category} · {propName(d.homeId)}{d.size ? ` · ${d.size}` : ""}</div>
                </div>
                <button type="button" onClick={() => remove(d)} style={{ border: "none", background: "none", color: "#B04A3F", cursor: "pointer", fontSize: 12.5, fontWeight: 600 }}>Remove</button>
              </div>
            ))}
          </div>
        )}

      {/* Upload */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end", borderTop: docs && docs.length ? "none" : `1px solid #F1F2F3`, paddingTop: 6 }}>
        <label style={{ flex: 2, minWidth: 180 }}>
          <span style={dlbl}>Title</span>
          <input style={dinp} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tenancy Agreement, Clós na Croise" />
        </label>
        <label style={{ flex: 1, minWidth: 150 }}>
          <span style={dlbl}>Category</span>
          <select style={dinp} value={category} onChange={(e) => setCategory(e.target.value)}>
            {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label style={{ flex: 1, minWidth: 150 }}>
          <span style={dlbl}>Property (optional)</span>
          <select style={dinp} value={homeId} onChange={(e) => setHomeId(e.target.value)}>
            <option value="">Portfolio-wide</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
        <input type="file" onChange={(e) => { setFile(e.target.files?.[0] || null); if (!title && e.target.files?.[0]) setTitle(e.target.files[0].name.replace(/\.[^.]+$/, "")); }} style={{ fontSize: 12.5, fontFamily: FONT }} />
        <button type="button" onClick={upload} disabled={busy || !SUPABASE_ENABLED} style={{ background: C.green, color: "#fff", border: "none", fontSize: 13, fontWeight: 600, padding: "8px 20px", borderRadius: RADIUS.pill, cursor: busy || !SUPABASE_ENABLED ? "not-allowed" : "pointer", opacity: busy || !SUPABASE_ENABLED ? 0.5 : 1, fontFamily: FONT }}>{busy ? "Uploading…" : "Upload document"}</button>
      </div>
      {err && <p style={{ color: "#B04A3F", fontSize: 12.5, background: "#FCE7E4", border: "1px solid #F0C3BC", borderRadius: 2, padding: "8px 11px", marginTop: 10, marginBottom: 0 }}>{err}</p>}
    </div>
  );
}

const dlbl = { fontSize: 11.5, fontWeight: 600, color: C.body, marginBottom: 5, display: "block" };
const dinp = { width: "100%", padding: "8px 10px", borderRadius: RADIUS.md, border: `1px solid ${C.line}`, fontSize: 13, fontFamily: FONT, color: C.ink, background: "#fff", boxSizing: "border-box" };

function Tile({ label, value }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.md, padding: "12px 14px" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.navy }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted }}>{label}</div>
    </div>
  );
}
