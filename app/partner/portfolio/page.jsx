"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { P, PRADIUS } from "@/lib/partnerTheme";
import { Card, Pill, H, Eyebrow, Muted, Bar, EmptyState, euro } from "@/components/partner/kit";
import { getPartnerContext, milestoneProgress, STATUS_META } from "@/lib/partners";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "handed-over", label: "Handed over" },
];

export default function PartnerPortfolio() {
  const [ctx, setCtx] = useState(null);
  const [filter, setFilter] = useState("all");
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  if (ctx.properties.length === 0) {
    return (
      <div>
        <Eyebrow>Homely programme</Eyebrow>
        <H size={25} as="h1" style={{ margin: "6px 0 18px" }}>Portfolio</H>
        <EmptyState title="No developments yet" message="Once your relationship manager assigns a development to you, it'll show here with its capital position, build progress and assigned applicant." />
      </div>
    );
  }

  const properties = ctx.properties.filter((p) => {
    if (filter === "all") return true;
    if (filter === "handed-over") return p.status === "handed-over";
    return p.status !== "handed-over";
  });

  return (
    <div>
      <Eyebrow>Homely programme</Eyebrow>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap", margin: "6px 0 18px" }}>
        <H size={25} as="h1">Portfolio</H>
        <div style={{ display: "flex", gap: 6, background: P.surface, border: `1px solid ${P.line}`, borderRadius: 999, padding: 4 }}>
          {FILTERS.map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)}
              style={{ border: "none", cursor: "pointer", padding: "7px 14px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, fontFamily: "inherit",
                background: filter === f.id ? P.navy : "transparent", color: filter === f.id ? "#fff" : P.muted }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
        {properties.map((p) => {
          const meta = STATUS_META[p.status] || {};
          const prog = milestoneProgress(p);
          const drawn = Math.round((p.capital.deployed / (p.capital.committed || 1)) * 100);
          return (
            <Link key={p.id} href={`/partner/portfolio/${p.id}`} style={{ textDecoration: "none" }}>
              <Card pad={0} style={{ overflow: "hidden", cursor: "pointer", height: "100%" }}>
                {/* Banner */}
                <div style={{ height: 74, background: `linear-gradient(120deg, ${p.tone}, ${shade(p.tone)})`, position: "relative", display: "flex", alignItems: "flex-end", padding: 14 }}>
                  <div style={{ position: "absolute", top: 12, right: 12 }}><Pill tone={meta.tone}>{meta.label}</Pill></div>
                  <div style={{ color: "#fff", fontWeight: 700, fontSize: 17, textShadow: "0 1px 8px rgba(0,0,0,0.25)" }}>{p.name}</div>
                </div>
                <div style={{ padding: 16 }}>
                  <Muted size={12.5}>{p.town}, Co. {p.county} · {p.type}</Muted>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, margin: "14px 0" }}>
                    <Metric label="Committed" value={euro(p.capital.committed, { compact: true })} />
                    <Metric label="Ownership" value={`${p.capital.ownershipPct}%`} />
                    <Metric label="Proj. yield" value={`${p.capital.projectedYieldPct}%`} />
                    <Metric label="Units" value={`${p.unitsSold}/${p.units} sold`} />
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <RowBar label="Build progress" pct={prog} tone="green" />
                  </div>
                  <RowBar label="Capital drawn" pct={drawn} tone="navy" />
                  {p.applicant && (
                    <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${P.lineSoft}`, display: "flex", alignItems: "center", gap: 9 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 999, background: P.navyTint, color: P.navy, display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700 }}>
                        {p.applicant.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: P.ink }}>{p.applicant.name}</div>
                        <div style={{ fontSize: 11, color: P.muted }}>Assigned applicant</div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: P.muted }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 650, color: P.ink, marginTop: 3 }}>{value}</div>
    </div>
  );
}

function RowBar({ label, pct, tone }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: P.muted, marginBottom: 5 }}>
        <span>{label}</span><span style={{ fontWeight: 600, color: P.ink }}>{Math.round(pct)}%</span>
      </div>
      <Bar pct={pct} tone={tone} height={7} />
    </div>
  );
}

// Slightly darken a hex for the banner gradient.
function shade(hex) {
  try {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, ((n >> 16) & 255) - 40);
    const g = Math.max(0, ((n >> 8) & 255) - 40);
    const b = Math.max(0, (n & 255) - 40);
    return `rgb(${r},${g},${b})`;
  } catch { return hex; }
}
