"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Pill, Button } from "@/components/ui/kit";
import Modal from "@/components/Modal";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { STAGES, stageMeta } from "@/lib/data/lifecycle";
import { getCustomers, getLastLogins, STAGE_TONE, inviteCustomer } from "@/lib/admin";

export default function AdminHome() {
  const [customers, setCustomers] = useState([]);
  const [lastLogins, setLastLogins] = useState({});
  const [q, setQ] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  // Add-customer modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [addBusy, setAddBusy] = useState(false);
  const [addError, setAddError] = useState(null);
  const [addSent, setAddSent] = useState(null); // email of the last invite sent

  const refresh = () => getCustomers().then(setCustomers);
  useEffect(() => { refresh(); getLastLogins().then(setLastLogins); }, []);

  const openAdd = () => { setForm({ firstName: "", lastName: "", email: "" }); setAddError(null); setAddSent(null); setAddOpen(true); };

  const submitAdd = async () => {
    setAddError(null);
    setAddBusy(true);
    try {
      const { ok, error } = await inviteCustomer(form);
      if (!ok) { setAddError(error || "Couldn't send the invite."); return; }
      setAddSent(form.email.trim().toLowerCase());
      setAddOpen(false);
      refresh(); // the new customer shows up in the pipeline
    } finally {
      setAddBusy(false);
    }
  };

  const filtered = useMemo(() => customers.filter((c) => {
    if (stageFilter !== "all" && c.stage !== stageFilter) return false;
    if (q && !(`${c.name} ${c.email}`.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  }), [customers, q, stageFilter]);

  const counts = useMemo(() => {
    const m = {};
    STAGES.forEach((s) => (m[s.id] = customers.filter((c) => c.stage === s.id).length));
    return m;
  }, [customers]);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: C.green }}>Customers</div>
          <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: C.navy, margin: "4px 0 0" }}>All customers</h1>
        </div>
        <Button variant="primary" size="sm" onClick={openAdd}>+ Add customer</Button>
      </div>

      {addSent && (
        <div style={{ background: C.greenTint, border: `1px solid #CFE1D4`, color: C.greenDark, borderRadius: RADIUS.md, padding: "10px 14px", fontSize: 13, marginBottom: 16 }}>
          Magic-link invite sent to <strong>{addSent}</strong>. They&apos;ll appear here once it&apos;s created; ask them to check their inbox (and spam) to sign in.
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => !addBusy && setAddOpen(false)}
        title="Add a customer"
        maxWidth={440}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setAddOpen(false)} disabled={addBusy}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={submitAdd} disabled={addBusy}>{addBusy ? "Sending…" : "Create & send magic link"}</Button>
          </>
        }
      >
        <p style={{ margin: "0 0 14px", fontSize: 13.5, color: C.muted, lineHeight: 1.5 }}>
          Creates the customer and emails them a magic link to sign into their account, no password needed. Re-sending to an existing email just sends a fresh link.
        </p>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <label style={{ flex: 1 }}>
            <span style={addLabel}>First name</span>
            <input style={addInput} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Sarah" />
          </label>
          <label style={{ flex: 1 }}>
            <span style={addLabel}>Last name</span>
            <input style={addInput} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Ryan" />
          </label>
        </div>
        <label style={{ display: "block", marginBottom: 4 }}>
          <span style={addLabel}>Email</span>
          <input style={addInput} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="sarah@example.com"
            onKeyDown={(e) => { if (e.key === "Enter" && !addBusy) submitAdd(); }} />
        </label>
        {addError && <p style={{ color: C.danger, fontSize: 12.5, background: C.dangerTint, border: "1px solid #F0C3BC", borderRadius: 2, padding: "8px 11px", marginTop: 10 }}>{addError}</p>}
      </Modal>

      {/* Stage summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 18 }}>
        {STAGES.map((s) => (
          <button key={s.id} type="button" onClick={() => setStageFilter(stageFilter === s.id ? "all" : s.id)}
            style={{ textAlign: "left", background: stageFilter === s.id ? C.greenTint : "#fff", border: `1px solid ${stageFilter === s.id ? C.green : "#E6E7E8"}`, borderRadius: RADIUS.md, padding: "12px 14px", cursor: "pointer", fontFamily: FONT }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.navy }}>{counts[s.id] || 0}</div>
            <div style={{ fontSize: 12, color: C.muted }}>{s.label}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email…"
          style={{ flex: 1, minWidth: 220, padding: "9px 13px", borderRadius: RADIUS.md, border: "1px solid #DDDEDF", fontFamily: FONT, fontSize: 13.5, background: "#fff" }} />
        {stageFilter !== "all" && (
          <button type="button" onClick={() => setStageFilter("all")} style={{ background: "none", border: "1px solid #DDDEDF", borderRadius: RADIUS.pill, padding: "8px 12px", fontSize: 12.5, cursor: "pointer", fontFamily: FONT, color: C.body }}>
            {stageMeta(stageFilter).label} ✕
          </button>
        )}
      </div>

      {/* Table (scrolls horizontally on narrow screens instead of clipping) */}
      <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg }}>
       <div style={{ minWidth: 680 }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 1.6fr 1fr 1fr 1fr", gap: 12, padding: "12px 16px", borderBottom: "1px solid #EDEEEF", fontSize: 11, fontWeight: 700, color: C.muted }}>
          <span>Customer</span><span>Stage</span><span>Property</span><span>Documents</span><span>Last active</span><span>Last login</span>
        </div>
        {filtered.map((c) => (
          <Link key={c.id} href={`/admin/${c.id}`} style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 1.6fr 1fr 1fr 1fr", gap: 12, padding: "13px 16px", borderBottom: "1px solid #F1F2F3", textDecoration: "none", color: C.ink, alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: C.navy }}>{c.name}{c.live && <span style={{ fontSize: 10, color: C.green, marginLeft: 6 }}>● live</span>}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{c.email}</div>
            </div>
            <span><Pill tone={STAGE_TONE[c.stage]}>{stageMeta(c.stage).label}</Pill></span>
            <span style={{ fontSize: 13, color: c.assignedProperty ? C.ink : C.muted }}>{c.assignedProperty || "–"}</span>
            <span style={{ fontSize: 13, color: c.docs.done >= c.docs.total ? C.green : C.body }}>{c.docs.done}/{c.docs.total}{c.docs.done >= c.docs.total ? " ✓" : ""}</span>
            <span style={{ fontSize: 12.5, color: C.muted }}>{new Date(c.lastActive).toLocaleDateString("en-IE", { day: "numeric", month: "short" })}</span>
            <span style={{ fontSize: 12.5, color: lastLogins[c.id] ? C.body : C.muted }} title={lastLogins[c.id] ? new Date(lastLogins[c.id]).toLocaleString("en-IE") : "No login recorded yet"}>
              {lastLogins[c.id] ? new Date(lastLogins[c.id]).toLocaleDateString("en-IE", { day: "numeric", month: "short" }) : "–"}
            </span>
          </Link>
        ))}
        {filtered.length === 0 && <div style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13.5 }}>No customers match.</div>}
       </div>
      </div>
    </div>
  );
}

const addLabel = { fontSize: 12, fontWeight: 600, color: C.body, marginBottom: 5, display: "block" };
const addInput = { width: "100%", padding: "9px 11px", borderRadius: RADIUS.md, border: `1px solid ${C.line}`, fontSize: 13.5, fontFamily: FONT, color: C.ink, background: "#fff", boxSizing: "border-box" };
