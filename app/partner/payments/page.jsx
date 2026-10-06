"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { P, PFONT, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Tag, H, Eyebrow, Muted, EmptyState, Button, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, allSchedule } from "@/lib/partners";
import { isMarkedPaid, markPaid, paymentsToCsv, downloadCsv } from "@/lib/partnerPayments";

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
  // Bump this to force a re-render after a mark-paid toggle (localStorage).
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);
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

  const exportCsv = () => {
    const csv = paymentsToCsv(all);
    const date = new Date().toISOString().slice(0, 10);
    downloadCsv(`homely-partner-payments-${date}.csv`, csv);
  };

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

      {/* Filter tabs + CSV export */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", flex: 1 }}>
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => setTab(t.id)}
                style={{ border: `1px solid ${on ? P.green : P.line}`, background: on ? P.green : P.surface, color: on ? "#fff" : P.body, cursor: "pointer", padding: "7px 16px", borderRadius: 999, fontSize: 13, fontWeight: 500, fontFamily: "inherit" }}>
                {t.label}
              </button>
            );
          })}
        </div>
        <Button variant="ghost" size="sm" onClick={exportCsv}>Download CSV</Button>
      </div>

      <Card pad={0} style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <div style={{ minWidth: 760 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1.2fr 1fr 1fr 1fr", gap: 12, padding: "12px 18px", borderBottom: `1px solid ${P.line}`, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: P.muted }}>
              <span>Date</span><span>Description</span><span>Property</span><span style={{ textAlign: "right" }}>Amount</span><span style={{ textAlign: "right" }}>Homely status</span><span style={{ textAlign: "right" }}>Your mark</span>
            </div>
            {rows.map((r) => (
              <PaymentRow key={r.propertyId + r.id} r={r} onToggle={refresh} />
            ))}
            {rows.length === 0 && <div style={{ padding: 24, textAlign: "center" }}><Muted>No payments in this view.</Muted></div>}
          </div>
        </div>
      </Card>

      <Muted size={11.5} style={{ marginTop: 14 }}>
        Amounts reflect the contracted rent and option fee per the tenancy and purchase-option agreements. Payment processing is handled directly between you and the occupier. The <em>Your mark</em> column lets you record what you&apos;ve received before Homely reconciles — a future Xero / bank-feed integration will do this automatically.
      </Muted>
    </div>
  );
}

function PaymentRow({ r, onToggle }) {
  const paid = isMarkedPaid(r.id);
  const toggle = () => { markPaid(r.id, !paid); onToggle && onToggle(); };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1.2fr 1fr 1fr 1fr", gap: 12, padding: "13px 18px", borderTop: `1px solid ${P.lineSoft}`, alignItems: "center" }}>
      <span style={{ fontSize: 12.5, color: P.body }}>{fmtDate(r.date)}</span>
      <span style={{ fontSize: 13.5, color: P.ink }}>{r.label}</span>
      <Link href={`/partner/portfolio/${r.propertyId}`} style={{ fontSize: 12.5, color: P.green, fontWeight: 600, textDecoration: "none" }}>{r.propertyName}</Link>
      <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14.5, color: P.ink }}>{euro(r.amount)}</span>
      <span style={{ textAlign: "right" }}><Tag tone={TONE[r.status]}>{LABEL[r.status]}</Tag></span>
      <span style={{ textAlign: "right" }}><MarkPaidControl paid={paid} onToggle={toggle} /></span>
    </div>
  );
}

function MarkPaidControl({ paid, onToggle }) {
  if (paid) {
    return (
      <button type="button" onClick={onToggle} title="Click to unmark"
        style={{ background: "none", border: "none", cursor: "pointer", fontFamily: PFONT, fontSize: 12, fontWeight: 600, color: P.green, padding: 0 }}>
        ✓ Paid
      </button>
    );
  }
  return (
    <button type="button" onClick={onToggle}
      style={{ background: "#fff", border: `1px solid ${P.line}`, color: P.body, cursor: "pointer", fontFamily: PFONT, fontSize: 11.5, fontWeight: 500, padding: "4px 12px", borderRadius: 999 }}>
      Mark paid
    </button>
  );
}
