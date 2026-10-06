"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { P, PFONT, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Tag, H, Eyebrow, Muted, EmptyState, Button, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, allSchedule } from "@/lib/partners";
import { isMarkedPaid, markPaid, marksFromProperties, paymentsToCsv, downloadCsv } from "@/lib/partnerPayments";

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
  const [q, setQ] = useState("");
  // Marks is a Set<paymentId> of partner-marked-paid rows; hydrated from the
  // Supabase schedule when live, from localStorage in demo mode. Toggle updates
  // this Set optimistically so the UI responds without a refetch.
  const [marks, setMarks] = useState(new Set());
  useEffect(() => { getPartnerContext().then((c) => { setCtx(c); setMarks(marksFromProperties(c?.properties)); }); }, []);
  const toggleMark = async (id) => {
    const next = !marks.has(id);
    const applied = await markPaid(id, next);
    setMarks((prev) => { const s = new Set(prev); if (applied) s.add(id); else s.delete(id); return s; });
  };

  const rows = useMemo(() => {
    if (!ctx) return [];
    const all = allSchedule(ctx.properties);
    const ql = q.trim().toLowerCase();
    const matches = (r) => !ql || `${r.propertyName || ""} ${r.label || ""}`.toLowerCase().includes(ql);
    // Tab filter uses effective status (mark folds into Received).
    const effective = (r) => (marks.has(r.id) ? "received" : r.status);
    return (tab === "all" ? all : all.filter((r) => effective(r) === tab)).filter(matches);
  }, [ctx, tab, q, marks]);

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
  const effective = (r) => (marks.has(r.id) ? "received" : r.status);
  const incomeToDate = ctx.properties.reduce((a, p) => a + p.incomeToDate, 0);
  const dueNow = all.filter((r) => effective(r) === "due").reduce((a, r) => a + r.amount, 0);
  const monthlyContracted = ctx.properties.reduce((a, p) => a + (p.status === "occupied" ? p.monthlyRent + p.monthlyOptionFee : 0), 0);
  const next = all.filter((r) => effective(r) !== "received").sort((a, b) => (a.date < b.date ? -1 : 1))[0];

  const exportCsv = () => {
    const csv = paymentsToCsv(rows, { marks });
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

      {/* Search + filter tabs + CSV export */}
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <PaymentSearch q={q} setQ={setQ} />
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
          <div style={{ minWidth: 720 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1.2fr 1fr 1.3fr", gap: 12, padding: "12px 18px", borderBottom: `1px solid ${P.line}`, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: P.muted }}>
              <span>Date</span><span>Description</span><span>Property</span><span style={{ textAlign: "right" }}>Amount</span><span style={{ textAlign: "right" }}>Status</span>
            </div>
            {rows.map((r) => (
              <PaymentRow key={r.propertyId + r.id} r={r} marked={marks.has(r.id)} onToggle={() => toggleMark(r.id)} />
            ))}
            {rows.length === 0 && <div style={{ padding: 24, textAlign: "center" }}><Muted>No payments in this view.</Muted></div>}
          </div>
        </div>
      </Card>

      <Muted size={11.5} style={{ marginTop: 14 }}>
        Amounts reflect the contracted rent and option fee per the tenancy and purchase-option agreements. Payment processing is handled directly between you and the occupier. Marking a payment as paid flips its status to Received — a future Xero / bank-feed integration will do this automatically.
      </Muted>
    </div>
  );
}

function PaymentSearch({ q, setQ }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: P.surface, border: `1px solid ${P.line}`, borderRadius: 999, padding: "0 14px", height: 36, flex: 1, minWidth: 220, maxWidth: 320 }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={P.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by property or description" aria-label="Search payments"
        style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontFamily: PFONT, fontSize: 13, color: P.ink, padding: "6px 0" }} />
      {q && <button type="button" onClick={() => setQ("")} aria-label="Clear search" style={{ background: "none", border: "none", color: P.muted, cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 2 }}>×</button>}
    </div>
  );
}

function PaymentRow({ r, marked, onToggle }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1.2fr 1fr 1.3fr", gap: 12, padding: "13px 18px", borderTop: `1px solid ${P.lineSoft}`, alignItems: "center" }}>
      <span style={{ fontSize: 12.5, color: P.body }}>{fmtDate(r.date)}</span>
      <span style={{ fontSize: 13.5, color: P.ink }}>{r.label}</span>
      <Link href={`/partner/portfolio/${r.propertyId}`} style={{ fontSize: 12.5, color: P.green, fontWeight: 600, textDecoration: "none" }}>{r.propertyName}</Link>
      <span style={{ textAlign: "right", fontFamily: PSERIF, fontSize: 14.5, color: P.ink }}>{euro(r.amount)}</span>
      <StatusCell r={r} marked={marked} onToggle={onToggle} />
    </div>
  );
}

// Single Status cell: Homely-side status unified with the partner's mark.
// Marked → "Received" + "You marked · undo". Unreconciled → the Homely
// status + "Mark paid". Already Homely-reconciled → clean tag, no link.
function StatusCell({ r, marked, onToggle }) {
  const effective = marked ? "received" : r.status;
  return (
    <span style={{ textAlign: "right", display: "inline-flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
      <Tag tone={TONE[effective]}>{LABEL[effective]}</Tag>
      {marked ? (
        <button type="button" onClick={onToggle} title="Click to undo"
          style={{ background: "none", border: "none", padding: 0, color: P.muted, fontSize: 10.5, fontWeight: 500, cursor: "pointer", fontFamily: PFONT }}>
          You marked · undo
        </button>
      ) : r.status !== "received" ? (
        <button type="button" onClick={onToggle}
          style={{ background: "none", border: "none", padding: 0, color: P.green, fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: PFONT }}>
          Mark paid
        </button>
      ) : null}
    </span>
  );
}
