"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { P } from "@/lib/partnerTheme";
import { Card, Stat, Pill, H, Eyebrow, Muted, EmptyState, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, allPayments } from "@/lib/partners";

const KIND = {
  drawdown: { label: "Drawdown", tone: "navy" },
  distribution: { label: "Distribution", tone: "green" },
  return: { label: "Return", tone: "green" },
};
const STATUS = {
  paid: { label: "Paid", tone: "green" },
  due: { label: "Due", tone: "amber" },
  scheduled: { label: "Scheduled", tone: "muted" },
  missed: { label: "Overdue", tone: "red" },
};
const TABS = [
  { id: "all", label: "All" },
  { id: "drawdown", label: "Drawdowns" },
  { id: "distribution", label: "Distributions" },
];

export default function PartnerPayments() {
  const [ctx, setCtx] = useState(null);
  const [tab, setTab] = useState("all");
  useEffect(() => { getPartnerContext().then(setCtx); }, []);

  const rows = useMemo(() => {
    if (!ctx) return [];
    const all = allPayments(ctx.properties);
    return tab === "all" ? all : all.filter((r) => r.kind === tab);
  }, [ctx, tab]);

  if (!ctx) return <Muted>Loading…</Muted>;

  if (ctx.properties.length === 0) {
    return (
      <div>
        <Eyebrow>Cash movements</Eyebrow>
        <H size={25} as="h1" style={{ margin: "6px 0 18px" }}>Payments & drawdowns</H>
        <EmptyState title="No movements yet" message="Drawdowns and distributions appear here once you have a development in your portfolio." />
      </div>
    );
  }

  const all = allPayments(ctx.properties);
  const drawn = all.filter((r) => r.kind === "drawdown" && r.status === "paid").reduce((a, r) => a + r.amount, 0);
  const distributed = all.filter((r) => r.kind === "distribution" && r.status === "paid").reduce((a, r) => a + r.amount, 0);
  const scheduled = all.filter((r) => r.status === "scheduled" || r.status === "due").reduce((a, r) => a + (r.kind === "drawdown" ? r.amount : 0), 0);
  const nextDue = all.filter((r) => r.status !== "paid").sort((a, b) => (a.date < b.date ? -1 : 1))[0];

  return (
    <div>
      <Eyebrow>Cash movements</Eyebrow>
      <H size={25} as="h1" style={{ margin: "6px 0 18px" }}>Payments & drawdowns</H>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 14, marginBottom: 22 }}>
        <Stat label="Capital drawn to date" value={euro(drawn, { compact: true })} />
        <Stat label="Distributions received" value={euro(distributed, { compact: true })} deltaTone="green" />
        <Stat label="Scheduled drawdowns" value={euro(scheduled, { compact: true })} />
        <Stat label="Next movement" value={nextDue ? fmtDate(nextDue.date) : "—"} sub={nextDue ? `${nextDue.propertyName}` : ""} />
      </div>

      <div style={{ display: "flex", gap: 6, background: P.surface, border: `1px solid ${P.line}`, borderRadius: 999, padding: 4, marginBottom: 16, width: "fit-content" }}>
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            style={{ border: "none", cursor: "pointer", padding: "7px 16px", borderRadius: 999, fontSize: 12.5, fontWeight: 600, fontFamily: "inherit",
              background: tab === t.id ? P.navy : "transparent", color: tab === t.id ? "#fff" : P.muted }}>
            {t.label}
          </button>
        ))}
      </div>

      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <div style={{ minWidth: 680 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.8fr 1fr 1fr 1fr", gap: 12, padding: "12px 18px", borderBottom: `1px solid ${P.lineSoft}`, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: P.muted }}>
              <span>Date</span><span>Description</span><span>Development</span><span style={{ textAlign: "right" }}>Amount</span><span style={{ textAlign: "right" }}>Status</span>
            </div>
            {rows.map((r) => {
              const kind = KIND[r.kind] || {};
              const st = STATUS[r.status] || {};
              const outflow = r.kind === "drawdown";
              return (
                <div key={r.propertyId + r.id} style={{ display: "grid", gridTemplateColumns: "1fr 1.8fr 1fr 1fr 1fr", gap: 12, padding: "13px 18px", borderBottom: `1px solid ${P.lineSoft}`, alignItems: "center" }}>
                  <span style={{ fontSize: 12.5, color: P.body }}>{fmtDate(r.date)}</span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 600, color: P.ink }}>{r.label}</span>
                    <span style={{ display: "block", marginTop: 3 }}><Pill tone={kind.tone}>{kind.label}</Pill></span>
                  </span>
                  <Link href={`/partner/portfolio/${r.propertyId}`} style={{ fontSize: 12.5, color: P.navy, fontWeight: 600, textDecoration: "none" }}>{r.propertyName}</Link>
                  <span style={{ textAlign: "right", fontSize: 14, fontWeight: 700, color: outflow ? P.ink : P.greenDark }}>{outflow ? "−" : "+"}{euro(r.amount)}</span>
                  <span style={{ textAlign: "right" }}><Pill tone={st.tone}>{st.label}</Pill></span>
                </div>
              );
            })}
            {rows.length === 0 && <div style={{ padding: 24, textAlign: "center" }}><Muted>No movements in this view.</Muted></div>}
          </div>
        </div>
      </Card>

      <Muted size={11.5} style={{ marginTop: 14 }}>
        Distributions are shown net of programme fees. Drawdown dates are indicative and confirmed by your relationship manager ahead of each call.
      </Muted>
    </div>
  );
}
