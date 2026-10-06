"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { P, PFONT, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { Card, Tag, H, Eyebrow, Muted, EmptyState, euro } from "@/components/partner/kit";
import { getPartnerContext, STATUS_META } from "@/lib/partners";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "occupied", label: "Occupied" },
  { id: "reserved", label: "Reserved" },
  { id: "purchased", label: "Purchased" },
  { id: "available", label: "Available" },
];

export default function PartnerPortfolio() {
  const [ctx, setCtx] = useState(null);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  if (ctx.properties.length === 0) {
    return (
      <div>
        <Eyebrow>Homely programme</Eyebrow>
        <H size={30} as="h1" style={{ margin: "8px 0 18px" }}>Portfolio</H>
        <EmptyState title="No properties yet" message="Once your relationship manager adds a property to your portfolio, it'll appear here with its occupier, income and value." />
      </div>
    );
  }

  const counts = ctx.properties.reduce((m, p) => ({ ...m, [p.status]: (m[p.status] || 0) + 1 }), {});
  const ql = q.trim().toLowerCase();
  const matches = (p) => !ql || `${p.name} ${p.town || ""} ${p.county || ""} ${p.occupier || ""} ${p.type || ""}`.toLowerCase().includes(ql);
  const properties = ctx.properties.filter((p) => (filter === "all" || p.status === filter) && matches(p));

  return (
    <div>
      <Eyebrow>Homely programme</Eyebrow>
      <H size={30} as="h1" style={{ margin: "8px 0 16px" }}>Portfolio</H>

      {/* Search + status filter */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 22 }}>
        <PropertySearch q={q} setQ={setQ} placeholder="Search by name, town, county or occupier" />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {FILTERS.map((f) => {
            const n = f.id === "all" ? ctx.properties.length : (counts[f.id] || 0);
            const on = filter === f.id;
            return (
              <button key={f.id} type="button" onClick={() => setFilter(f.id)}
                style={{ border: `1px solid ${on ? P.green : P.line}`, background: on ? P.green : P.surface, color: on ? "#fff" : P.body,
                  cursor: "pointer", padding: "7px 16px", borderRadius: 999, fontSize: 13, fontWeight: 500, fontFamily: "inherit" }}>
                {f.label} <span style={{ opacity: 0.7 }}>· {n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 18 }}>
        {properties.map((p) => {
          const meta = STATUS_META[p.status] || {};
          return (
            <Link key={p.id} href={`/partner/portfolio/${p.id}`} style={{ textDecoration: "none" }}>
              <Card pad={16} style={{ height: "100%", display: "flex", flexDirection: "column", cursor: "pointer" }}>
                <div style={{ position: "relative", aspectRatio: "3 / 2", background: p.tone || P.greenTint, borderRadius: 12, overflow: "hidden" }}>
                  {p.photo && /* eslint-disable-next-line @next/next/no-img-element */ (
                    <img src={p.photo} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: p.status === "available" ? "grayscale(0.15)" : "none" }} />
                  )}
                  <div style={{ position: "absolute", top: 10, left: 10 }}><Tag tone={meta.tone}>{meta.label}</Tag></div>
                </div>
                <div style={{ padding: "14px 2px 2px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <div style={{ fontFamily: PSERIF, fontSize: 18, fontWeight: 500, color: P.ink }}>{p.name}</div>
                  <div style={{ fontSize: 12.5, color: P.muted, marginBottom: 12 }}>{p.town}, Co. {p.county} · {p.type}</div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 10px", marginBottom: 14 }}>
                    <Metric label="Occupier" value={p.occupier || "—"} />
                    <Metric label="Monthly income" value={p.monthlyRent ? `${euro(p.monthlyRent + p.monthlyOptionFee)}/mo` : "—"} />
                    <Metric label="Current value" value={euro(p.currentValue, { compact: true })} />
                    <Metric label="Yield" value={`${p.yieldPct}%`} />
                  </div>

                  <div style={{ marginTop: "auto", paddingTop: 12, borderTop: `1px solid ${P.lineSoft}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11.5, color: P.muted }}>Income to date</span>
                    <span style={{ fontFamily: PSERIF, fontSize: 15, color: P.green, fontWeight: 600 }}>{euro(p.incomeToDate)}</span>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
      {properties.length === 0 && (
        <div style={{ marginTop: 18 }}>
          <Muted>{ql ? `No properties match “${q}”${filter !== "all" ? ` in ${filter}` : ""}.` : "No properties with this status."}</Muted>
        </div>
      )}
    </div>
  );
}

function PropertySearch({ q, setQ, placeholder }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: P.surface, border: `1px solid ${P.line}`, borderRadius: 999, padding: "0 14px", height: 36, flex: 1, minWidth: 220, maxWidth: 360 }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={P.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label="Search"
        style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontFamily: PFONT, fontSize: 13, color: P.ink, padding: "6px 0" }} />
      {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search" style={{ background: "none", border: "none", color: P.muted, cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 2 }}>×</button>}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: P.muted }}>{label}</div>
      <div style={{ fontSize: 13.5, fontWeight: 500, color: P.ink, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value}</div>
    </div>
  );
}
