"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Pill } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { STAGES, stageMeta } from "@/lib/data/lifecycle";
import { getCustomers, STAGE_TONE } from "@/lib/admin";

export default function AdminHome() {
  const [customers, setCustomers] = useState([]);
  const [q, setQ] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  useEffect(() => { getCustomers().then(setCustomers); }, []);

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
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.green }}>Customers</div>
        <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: C.navy, margin: "4px 0 0" }}>All customers</h1>
      </div>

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
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 1.6fr 1fr 1fr", gap: 12, padding: "12px 16px", borderBottom: "1px solid #EDEEEF", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: C.muted }}>
          <span>Customer</span><span>Stage</span><span>Property</span><span>Documents</span><span>Last active</span>
        </div>
        {filtered.map((c) => (
          <Link key={c.id} href={`/admin/${c.id}`} style={{ display: "grid", gridTemplateColumns: "2fr 1.2fr 1.6fr 1fr 1fr", gap: 12, padding: "13px 16px", borderBottom: "1px solid #F1F2F3", textDecoration: "none", color: C.ink, alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: C.navy }}>{c.name}{c.live && <span style={{ fontSize: 10, color: C.green, marginLeft: 6 }}>● live</span>}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{c.email}</div>
            </div>
            <span><Pill tone={STAGE_TONE[c.stage]}>{stageMeta(c.stage).label}</Pill></span>
            <span style={{ fontSize: 13, color: c.assignedProperty ? C.ink : C.muted }}>{c.assignedProperty || "—"}</span>
            <span style={{ fontSize: 13, color: c.docs.done >= c.docs.total ? C.green : C.body }}>{c.docs.done}/{c.docs.total}{c.docs.done >= c.docs.total ? " ✓" : ""}</span>
            <span style={{ fontSize: 12.5, color: C.muted }}>{new Date(c.lastActive).toLocaleDateString("en-IE", { day: "numeric", month: "short" })}</span>
          </Link>
        ))}
        {filtered.length === 0 && <div style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13.5 }}>No customers match.</div>}
       </div>
      </div>
    </div>
  );
}
