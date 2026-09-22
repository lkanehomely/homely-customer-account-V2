"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { P, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Tag, H, Eyebrow, Muted, EmptyState, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, allSchedule } from "@/lib/partners";

const TONE = { received: "green", due: "amber", upcoming: "muted" };
const LABEL = { received: "Received", due: "Due", upcoming: "Upcoming" };
const TABS = [
  { id: "all", label: "All" },
  { id: "received", label: "Received" },
  { id: "due", label: "Due" },
  { id: "upcoming", label: "Upcoming" },
];

export default function PartnerPayments() {
  const [ctx, setCtx] = useState(null);
  const [tab, setTab] = useState("all");
  useEffect(() => { getPartnerContext().then(setCtx); }, []);

  const rows = useMemo(() => {
    if (!ctx) return [];
    const all = allSchedule(ctx.properties);
    return tab === "all" ? all : all.filter((r) => r.status === tab);
  }, [ctx, tab]);

  if (!ctx) return <Muted>Loading…</Muted>;

  if (ctx.properties.length === 0) {
    return (
      <div>
        <Eyebrow>Contracted income</Eyebrow>
        <H size={30} as="h1" style={{ margin: "8px 0 18px" }}>Payment schedule</H>
        <EmptyState title="No scheduled payments yet" message="Your contracted rent and option-fee receipts will appear here once you have an occupied property." />
      </div>
    );
  }

  const all = allSchedule(ctx.properties);
  const incomeToDate = ctx.properties.reduce((a, p) => a + p.incomeToDate, 0);
  const dueNow = all.filter((r) => r.status === "due").reduce((a, r) => a + r.amount, 0);
  const monthlyContracted = ctx.properties.reduce((a, p) => a + (p.status === "occupied" ? p.monthlyRent + p.monthlyOptionFee : 0), 0);
  const next = all.filter((r) => r.status !== "received").sort((a, b) => (a.date < b.date ? -1 : 1))[0];

  return (
    <div>
      <Eyebrow>Contracted income</Eyebrow>
      <H size={30} as="h1" style={{ margin: "8px 0 6px" }}>Payment schedule</H>
      <Muted style={{ marginBottom: 22 }}>The contracted rent and option-fee payments due to you across the portfolio.</Muted>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 12, marginBottom: 22 }}>
        <Stat label="Income to date" value={euro(incomeToDate)} />
        <Stat label="Contracted monthly" value={euro(monthlyContracted)} sub="Current occupied units" />
        <Stat label="Due this month" value={euro(dueNow)} />
        <Stat label="Next payment" value={next ? fmtDate(next.date) : "—"} sub={next ? next.propertyName : ""} />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <button key={t.id} type="button" onClick={() => setTab(t.id)}
              style={{ border: `1px solid ${on ? P.green : P.line}`, background: on ? P.green : P.surface, color: on ? "#fff" : P.body, cursor: "pointer", padding: "8px 15px", borderRadius: PRADIUS.sm, fontSize: 13, fontWeight: 500, fontFamily: "inherit" }}>
              {t.label}
            </button>
          );
        })}
      </div>

      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: 640 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1.2fr 1fr 1fr", gap: 12, padding: "12px 18px", borderBottom: `1px solid ${P.line}`, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: P.muted }}>
              <span>Date</span><span>Description</span><span>Property</span><span style={{ textAlign: "right" }}>Amount</span><span style={{ textAlign: "right" }}>Status</span>
            </div>
            {rows.map((r) => (
              <div key={r.propertyId + r.id} style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1.2fr 1fr 1fr", gap: 12, padding: "13px 18px", borderTop: `1px solid ${P.lineSoft}`, alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: P.body }}>{fmtDate(r.date)}</span>
                <span style={{ fontSize: 13.5, color: P.ink }}>{r.label}</span>
                <Link href={`/partner/portfolio/${r.propertyId}`} style={{ fontSize: 12.5, color: P.green, fontWeight: 600, textDecoration: "none" }}>{r.propertyName}</Link>
                <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14.5, color: P.ink }}>{euro(r.amount)}</span>
                <span style={{ textAlign: "right" }}><Tag tone={TONE[r.status]}>{LABEL[r.status]}</Tag></span>
              </div>
            ))}
            {rows.length === 0 && <div style={{ padding: 24, textAlign: "center" }}><Muted>No payments in this view.</Muted></div>}
          </div>
        </div>
      </Card>

      <Muted size={11.5} style={{ marginTop: 14 }}>
        Amounts reflect the contracted rent and option fee per the tenancy and purchase-option agreements. Payment processing is handled directly between you and the occupier.
      </Muted>
    </div>
  );
}
