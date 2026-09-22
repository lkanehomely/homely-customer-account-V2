"use client";

import { useEffect, useMemo, useState } from "react";
import { P } from "@/lib/partnerTheme";
import { Card, Pill, H, Eyebrow, Muted, Button, EmptyState, fmtDate } from "@/components/partner/kit";
import { getPartnerContext } from "@/lib/partners";

export default function PartnerDocuments() {
  const [ctx, setCtx] = useState(null);
  const [cat, setCat] = useState("all");
  useEffect(() => { getPartnerContext().then(setCtx); }, []);

  const categories = useMemo(() => {
    if (!ctx) return [];
    return ["all", ...Array.from(new Set((ctx.documents || []).map((d) => d.category)))];
  }, [ctx]);

  if (!ctx) return <Muted>Loading…</Muted>;

  if ((ctx.documents || []).length === 0) {
    return (
      <div>
        <Eyebrow>Data room</Eyebrow>
        <H size={25} as="h1" style={{ margin: "6px 0 18px" }}>Reports & documents</H>
        <EmptyState title="No documents yet" message="Agreements, appraisals, construction updates and quarterly reports will appear here as your relationship manager shares them." />
      </div>
    );
  }

  const propName = (pid) => ctx.properties.find((p) => p.id === pid)?.name || "Portfolio-wide";
  const docs = (ctx.documents || [])
    .filter((d) => cat === "all" || d.category === cat)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div>
      <Eyebrow>Data room</Eyebrow>
      <H size={25} as="h1" style={{ margin: "6px 0 6px" }}>Reports & documents</H>
      <Muted style={{ marginBottom: 18 }}>Agreements, appraisals, construction updates and quarterly reports for your portfolio.</Muted>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        {categories.map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)}
            style={{ border: `1px solid ${cat === c ? P.navy : P.line}`, background: cat === c ? P.navy : P.surface, color: cat === c ? "#fff" : P.body,
              cursor: "pointer", padding: "7px 14px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, fontFamily: "inherit" }}>
            {c === "all" ? "All documents" : c}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {docs.map((d) => (
          <Card key={d.id} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: P.navyTint, color: P.navy, display: "grid", placeItems: "center", flexShrink: 0, fontSize: 11.5, fontWeight: 800 }}>PDF</div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 650, color: P.ink, lineHeight: 1.35 }}>{d.title}</div>
                <div style={{ marginTop: 6 }}><Pill tone="navy">{d.category}</Pill></div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: `1px solid ${P.lineSoft}` }}>
              <Muted size={11.5}>{propName(d.propertyId)} · {fmtDate(d.date)} · {d.size}</Muted>
              <Button size="sm" variant="ghost">Download</Button>
            </div>
          </Card>
        ))}
        {docs.length === 0 && <Muted>No documents in this category.</Muted>}
      </div>
    </div>
  );
}
