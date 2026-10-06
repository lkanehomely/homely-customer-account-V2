"use client";

// Per-property P&L statement, print-ready. Opens in its own tab from the
// property detail header. Uses the shared partner cashflow helper (restricted
// to the single property) and the received-payment totals we can derive from
// its schedule. Any accountant / lender will take this as a starting point.

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { P, PFONT, PSERIF } from "@/lib/partnerTheme";
import { getPartnerProperty, cashflow, STATUS_META, MGMT_FEE_PCT, LOAN_RATE_PCT } from "@/lib/partners";
import { marksFromProperties } from "@/lib/partnerPayments";

const euro = (n) => (n == null || isNaN(n) ? "—" : "€" + Math.round(n).toLocaleString("en-IE"));
const date = (d) => (d ? new Date(d).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" }) : "—");

export default function PartnerPropertyPL() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  useEffect(() => { getPartnerProperty(id).then(setData); }, [id]);
  if (!data) return <Page><p style={{ color: P.muted }}>Loading…</p></Page>;
  const { property: p, partner } = data;
  if (!p) return <Page><p style={{ color: P.muted }}>This property isn&apos;t in your portfolio.</p></Page>;

  // Cashflow restricted to this single property (so platform fee, NOI, interest
  // and net all stay apples-for-apples with the portfolio-wide number).
  const cf = useMemo(() => cashflow([p], { feePct: MGMT_FEE_PCT, ratePct: LOAN_RATE_PCT }), [p]);

  // Received = Homely-reconciled OR partner-marked, so the statement matches
  // what the partner sees in the schedule view.
  const schedule = (p.paymentSchedule || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  const marks = useMemo(() => marksFromProperties([p]), [p]);
  const effective = (s) => (marks.has(s.id) ? "received" : s.status);
  const received = schedule.filter((s) => effective(s) === "received");
  const receivedTotal = received.reduce((a, s) => a + s.amount, 0);
  const dueTotal = schedule.filter((s) => effective(s) === "due").reduce((a, s) => a + s.amount, 0);
  const upcomingTotal = schedule.filter((s) => effective(s) === "upcoming").reduce((a, s) => a + s.amount, 0);
  const meta = STATUS_META[p.status] || {};

  const generatedAt = new Date();
  const periodStart = schedule[0]?.date || p.startDate;
  const growth = p.currentValue ? ((p.projectedValue - p.currentValue) / p.currentValue) * 100 : 0;
  const equity = p.currentValue - (p.loanAmount || 0);
  const ltv = p.currentValue ? ((p.loanAmount || 0) / p.currentValue) * 100 : 0;

  return (
    <Page>
      {/* Toolbar — hidden on print */}
      <div className="pl-toolbar">
        <Link href={`/partner/portfolio/${p.id}`} style={{ fontSize: 13, color: P.muted, textDecoration: "none" }}>← Back to property</Link>
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" onClick={() => window.print()}
            style={{ background: P.green, color: "#fff", border: "none", borderRadius: 999, padding: "9px 18px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: PFONT }}>
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Letterhead */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 18, borderBottom: `2px solid ${P.greenDark}`, paddingBottom: 18, marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: PSERIF, fontSize: 24, fontWeight: 600, color: P.greenDeep, letterSpacing: "-0.015em" }}>Homely</div>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: P.muted, marginTop: 2 }}>Partner statement</div>
        </div>
        <div style={{ textAlign: "right", fontSize: 11.5, color: P.muted, lineHeight: 1.5 }}>
          <div>Homely Technologies Limited</div>
          <div>33 Dawson Street, Dublin 2, D02 V974</div>
          <div>partners@ownhomely.com</div>
        </div>
      </header>

      {/* Property + partner block */}
      <section style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20, marginBottom: 24 }}>
        <div>
          <SectionLabel>Property</SectionLabel>
          <div style={{ fontFamily: PSERIF, fontSize: 20, fontWeight: 600, color: P.ink, marginTop: 2 }}>{p.name}</div>
          <div style={{ fontSize: 12.5, color: P.body, marginTop: 2 }}>{p.town}, Co. {p.county}</div>
          <div style={{ fontSize: 12, color: P.muted, marginTop: 2 }}>{p.type} · {p.beds} · Status: {meta.label || p.status}</div>
          {p.occupier && <div style={{ fontSize: 12, color: P.muted, marginTop: 2 }}>Occupier: {p.occupier}</div>}
        </div>
        <div>
          <SectionLabel>Issued to</SectionLabel>
          <div style={{ fontFamily: PSERIF, fontSize: 15.5, fontWeight: 600, color: P.ink, marginTop: 2 }}>{partner?.name}</div>
          {partner?.contact && <div style={{ fontSize: 12, color: P.muted, marginTop: 2 }}>Attn: {partner.contact}</div>}
          {partner?.address && <div style={{ fontSize: 12, color: P.muted, marginTop: 2 }}>{partner.address}</div>}
          <SectionLabel style={{ marginTop: 14 }}>Statement</SectionLabel>
          <table style={{ fontSize: 12, color: P.body, marginTop: 4, borderCollapse: "collapse" }}>
            <tbody>
              <KvRow k="Period from" v={date(periodStart)} />
              <KvRow k="Period to" v={date(generatedAt)} />
              <KvRow k="Issued" v={date(generatedAt)} />
            </tbody>
          </table>
        </div>
      </section>

      {/* Income summary */}
      <section style={{ marginBottom: 24 }}>
        <SectionLabel>Income summary</SectionLabel>
        <table style={plTable}>
          <tbody>
            <Row label="Monthly rent (contracted)" value={euro(p.monthlyRent)} />
            <Row label="Monthly option fee (contracted)" value={euro(p.monthlyOptionFee)} />
            <Row label="Combined monthly" value={euro(p.monthlyRent + p.monthlyOptionFee)} strong />
            <Row label="Upfront payment" value={euro(p.upfrontPayment)} />
            <Row label="Received to date (reconciled)" value={euro(receivedTotal + (p.upfrontPayment || 0))} strong />
            <Row label="Due now (unreconciled)" value={euro(dueTotal)} note="Awaiting receipt / reconciliation" />
            <Row label="Upcoming (scheduled)" value={euro(upcomingTotal)} />
            <Row label="Total expected income (term)" value={euro(p.expectedIncome)} strong last />
          </tbody>
        </table>
      </section>

      {/* Net to equity (indicative, annualised) */}
      <section style={{ marginBottom: 24 }}>
        <SectionLabel>Net to equity (indicative, annualised)</SectionLabel>
        <table style={plTable}>
          <tbody>
            <Row label="Gross rental income" value={`+${euro(cf.grossAnnual)}`} note="Rent + option, annualised when occupied" />
            <Row label={`Platform & management fee (${cf.feePct}%)`} value={`−${euro(cf.fee)}`} />
            <Row label="Net operating income (NOI)" value={euro(cf.noi)} strong />
            <Row label={`Debt service · interest (${cf.ratePct}%)`} value={`−${euro(cf.interest)}`} />
            <Row label="Net cashflow to equity" value={euro(cf.net)} strong accent note={`≈ ${euro(cf.netMonthly)}/mo`} last />
          </tbody>
        </table>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 10 }}>
          <Mini label="Net operating yield" value={`${cf.netYield.toFixed(1)}%`} />
          <Mini label="Cash-on-cash" value={`${cf.cashOnCash.toFixed(1)}%`} />
          <Mini label="Debt service coverage" value={cf.dscr ? `${cf.dscr.toFixed(2)}×` : "—"} />
        </div>
      </section>

      {/* Asset status */}
      <section style={{ marginBottom: 24 }}>
        <SectionLabel>Asset status</SectionLabel>
        <table style={plTable}>
          <tbody>
            <Row label="Current value" value={euro(p.currentValue)} />
            <Row label="Projected value (option exercise)" value={euro(p.projectedValue)} note={`${growth >= 0 ? "+" : ""}${growth.toFixed(1)}% projected`} />
            <Row label="Outstanding loan" value={euro(p.loanAmount)} />
            <Row label="Net equity" value={euro(equity)} strong />
            <Row label="Loan-to-value" value={`${ltv.toFixed(1)}%`} last />
          </tbody>
        </table>
      </section>

      {/* Received payments ledger */}
      {received.length > 0 && (
        <section style={{ marginBottom: 24 }}>
          <SectionLabel>Received payments</SectionLabel>
          <table style={{ ...plTable, marginTop: 6 }}>
            <thead>
              <tr style={{ fontSize: 10, fontWeight: 700, color: P.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                <th style={{ textAlign: "left", padding: "6px 10px", borderBottom: `1px solid ${P.line}` }}>Date</th>
                <th style={{ textAlign: "left", padding: "6px 10px", borderBottom: `1px solid ${P.line}` }}>Description</th>
                <th style={{ textAlign: "right", padding: "6px 10px", borderBottom: `1px solid ${P.line}` }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {received.map((s) => (
                <tr key={s.id}>
                  <td style={td}>{date(s.date)}</td>
                  <td style={td}>{s.label}</td>
                  <td style={{ ...td, textAlign: "right", fontFamily: PSERIF, fontWeight: 600 }}>{euro(s.amount)}</td>
                </tr>
              ))}
              <tr style={{ background: P.paper }}>
                <td style={{ ...td, fontWeight: 700 }} colSpan={2}>Total received</td>
                <td style={{ ...td, textAlign: "right", fontFamily: PSERIF, fontWeight: 700, color: P.green }}>{euro(receivedTotal)}</td>
              </tr>
            </tbody>
          </table>
        </section>
      )}

      <footer style={{ marginTop: 32, paddingTop: 16, borderTop: `1px solid ${P.lineSoft}`, fontSize: 10.5, color: P.muted, lineHeight: 1.6 }}>
        <strong>Notes.</strong> This statement is produced for information only and
        is not a tax document. Received amounts reflect payments reconciled by
        Homely. The Net-to-equity block uses an {MGMT_FEE_PCT}% platform &amp;
        management fee and an assumed {LOAN_RATE_PCT}% cost of debt — your
        actual terms govern. For questions, email partners@ownhomely.com.
      </footer>

      <style>{`
        @media print {
          .pl-toolbar { display: none !important; }
          body { background: #fff !important; }
        }
      `}</style>
    </Page>
  );
}

function Page({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: P.paper, color: P.ink, fontFamily: PFONT, padding: "28px 20px 48px" }}>
      <div style={{ maxWidth: 820, margin: "0 auto", background: "#fff", border: `1px solid ${P.lineSoft}`, borderRadius: 16, padding: "32px 36px" }}>
        {children}
      </div>
    </div>
  );
}

function SectionLabel({ children, style }) {
  return <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: P.muted, ...style }}>{children}</div>;
}

const plTable = { width: "100%", borderCollapse: "collapse", marginTop: 8 };
const td = { padding: "10px 10px", fontSize: 12.5, color: P.body, borderBottom: `1px solid ${P.lineSoft}` };

function Row({ label, value, note, strong, accent, last }) {
  const borderBottom = last ? "none" : `1px solid ${P.lineSoft}`;
  const labelCol = {
    padding: "10px 10px",
    fontSize: strong || accent ? 13 : 12.5,
    fontWeight: strong || accent ? 600 : 400,
    color: strong || accent ? P.ink : P.body,
    borderBottom,
  };
  const valueCol = {
    padding: "10px 10px",
    textAlign: "right",
    whiteSpace: "nowrap",
    fontFamily: PSERIF,
    fontWeight: strong || accent ? 700 : 600,
    fontSize: accent ? 18 : strong ? 14.5 : 13.5,
    color: accent ? P.green : P.ink,
    borderBottom,
  };
  return (
    <tr>
      <td style={labelCol}>{label}{note && <span style={{ display: "block", fontSize: 10.5, fontWeight: 400, color: P.muted, marginTop: 2 }}>{note}</span>}</td>
      <td style={valueCol}>{value}</td>
    </tr>
  );
}

function KvRow({ k, v }) {
  return (
    <tr>
      <td style={{ padding: "3px 10px 3px 0", color: P.muted, fontSize: 12 }}>{k}</td>
      <td style={{ padding: "3px 0", color: P.ink, fontSize: 12, fontWeight: 500 }}>{v}</td>
    </tr>
  );
}

function Mini({ label, value }) {
  return (
    <div style={{ background: P.paper, border: `1px solid ${P.lineSoft}`, borderRadius: 12, padding: "10px 12px" }}>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: P.muted }}>{label}</div>
      <div style={{ fontFamily: PSERIF, fontSize: 18, fontWeight: 600, color: P.ink, marginTop: 2 }}>{value}</div>
    </div>
  );
}
