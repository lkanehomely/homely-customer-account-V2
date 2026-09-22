"use client";

import { useEffect, useState } from "react";
import { P, PRADIUS } from "@/lib/partnerTheme";
import { Card, H, Eyebrow, Muted, Tabs, EmptyState, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, DOC_CATEGORIES } from "@/lib/partners";

export default function PartnerDocuments() {
  const [ctx, setCtx] = useState(null);
  const [tab, setTab] = useState(DOC_CATEGORIES[0]);
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const docs = ctx.documents || [];
  const propName = (pid) => (pid ? ctx.properties.find((p) => p.id === pid)?.name || "Property" : "Portfolio-wide");
  const inTab = docs.filter((d) => d.category === tab).sort((a, b) => (a.date < b.date ? 1 : -1));
  const tabs = DOC_CATEGORIES.map((c) => ({ id: c, label: c, count: docs.filter((d) => d.category === c).length }));

  return (
    <div>
      <Eyebrow>Data room</Eyebrow>
      <H size={30} as="h1" style={{ margin: "8px 0 6px" }}>Reports & documents</H>
      <Muted style={{ marginBottom: 20 }}>Your agreements, side letters and reports — also available on each property.</Muted>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {inTab.length === 0 ? (
        <EmptyState title={`No ${tab.toLowerCase()} yet`} message="Documents in this category will appear here as your relationship manager shares them." />
      ) : (
        <Card pad={0} style={{ overflow: "hidden" }}>
          {inTab.map((d, i) => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 18px", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
              <div style={{ width: 40, height: 40, borderRadius: PRADIUS.sm, background: P.greenTint, color: P.greenDeep, display: "grid", placeItems: "center", flexShrink: 0, fontSize: 11, fontWeight: 700 }}>PDF</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: P.ink }}>{d.title}</div>
                <div style={{ fontSize: 11.5, color: P.muted, marginTop: 2 }}>{propName(d.propertyId)} · {fmtDate(d.date)} · {d.size}</div>
              </div>
              <button type="button" style={{ border: `1px solid ${P.line}`, background: "#fff", color: P.ink, fontSize: 12.5, fontWeight: 500, padding: "8px 15px", borderRadius: PRADIUS.sm, cursor: "pointer", fontFamily: "inherit" }}>Download</button>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
