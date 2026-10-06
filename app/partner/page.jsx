"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { P, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Tag, H, Eyebrow, Muted, SectionTitle, EmptyState, Button, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, portfolioKpis, upcomingMilestones, ltvSeries, allocationByCounty, cashflow, STATUS_META, MILESTONE_TYPE_LABEL } from "@/lib/partners";
import { isMarkedPaid } from "@/lib/partnerPayments";

export default function PartnerOverview() {
  const [ctx, setCtx] = useState(null);
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const { partner, properties, activity } = ctx;

  if (properties.length === 0) {
    return (
      <div>
        <Eyebrow>Portfolio overview</Eyebrow>
        <H size={34} as="h1" style={{ margin: "8px 0 24px" }}>Welcome, {partner?.contact?.split(" ")[0] || partner?.name}</H>
        <EmptyState title="No properties assigned yet"
          message="Your portfolio will appear here as soon as the Homely team adds your first property. You'll then track income, value, occupiers and milestones."
          action={<a href="mailto:partners@ownhomely.com" style={{ color: P.green, fontWeight: 600, fontSize: 13, textDecoration: "none" }}>Email the Homely team →</a>} />
      </div>
    );
  }

  const k = portfolioKpis(properties);
  const milestones = upcomingMilestones(properties, 5);
  const series = ltvSeries(properties);
  const counties = allocationByCounty(properties);
  const cf = cashflow(properties);

  const emailSubject = encodeURIComponent(`Partner enquiry — ${partner?.name || "Portfolio"}`);
  const emailBody = encodeURIComponent(`Hi Homely team,\n\n[Your question here]\n\nFrom: ${partner?.contact || partner?.name}\nPartner: ${partner?.name}\n`);

  const attention = attentionItems(ctx);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
        <div>
          <Eyebrow>Portfolio overview</Eyebrow>
          <H size={34} as="h1" style={{ margin: "8px 0 4px" }}>Welcome back, {partner?.contact?.split(" ")[0] || partner?.name}</H>
          <Muted>{partner?.name} · {properties.length} {properties.length === 1 ? "property" : "properties"} in the Homely programme</Muted>
        </div>
        <Button variant="ghost" size="sm" href={`mailto:partners@ownhomely.com?subject=${emailSubject}&body=${emailBody}`}>Email the Homely team</Button>
      </div>

      {/* Needs your attention — only renders when there's something */}
      {attention.length > 0 && (
        <div style={{ background: P.surface, border: `1px solid ${P.lineSoft}`, borderLeft: `3px solid ${P.amber}`, borderRadius: PRADIUS.md, padding: "14px 18px", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <IconBell />
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: P.muted }}>Needs your attention</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${attention.length}, 1fr)`, gap: 14 }} className="pt-attention">
            {attention.map((a) => (
              <Link key={a.kind} href={a.href}
                style={{ display: "block", padding: "10px 12px", borderRadius: PRADIUS.sm, textDecoration: "none",
                  background: a.tone === "amber" ? P.amberTint : P.greenTint,
                  color: P.ink, transition: "transform .15s ease" }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: P.ink }}>{a.title}</div>
                <div style={{ fontSize: 11.5, color: P.body, marginTop: 2, lineHeight: 1.4 }}>{a.blurb}</div>
              </Link>
            ))}
          </div>
          <style>{`@media (max-width: 760px){ .pt-attention{ grid-template-columns: 1fr !important; } }`}</style>
        </div>
      )}

      {/* Headline band */}
      <div style={{ background: P.greenDark, borderRadius: PRADIUS.md, padding: "24px 26px", color: "#fff", marginBottom: 16, display: "flex", gap: 40, flexWrap: "wrap" }}>
        <Head label="Income to date" value={euro(k.incomeToDate)} />
        <Divider />
        <Head label="Current portfolio value" value={euro(k.currentValue)} sub={`${k.growth >= 0 ? "+" : ""}${k.growth.toFixed(1)}% projected`} />
        <Divider />
        <Head label="Net equity" value={euro(k.equity)} sub={`LTV ${k.ltv.toFixed(1)}%`} />
      </div>

      {/* KPI grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))", gap: 12, marginBottom: 24 }}>
        <Stat label="Total expected income" value={euro(k.expectedIncome, { compact: true })} sub="Over contracted terms" />
        <Stat label="Projected portfolio value" value={euro(k.projectedValue, { compact: true })} />
        <Stat label="Portfolio yield" value={`${k.yieldPct.toFixed(1)}%`} sub="Blended, p.a." />
        <Stat label="Portfolio LTV" value={`${k.ltv.toFixed(1)}%`} sub={`${euro(k.loan, { compact: true })} debt`} />
        <Stat label="Occupancy" value={`${Math.round(k.occupancyRate)}%`} sub={`${k.occupied} of ${k.units} let`} />
        <Stat label="Gross monthly income" value={euro(k.grossMonthly)} sub={`${euro(k.annualGross, { compact: true })} p.a.`} />
      </div>

      {/* LTV chart + net income cashflow, side by side */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16, marginBottom: 16 }} className="pt-cols">
        <div>
          <SectionTitle sub="Projected annual value vs outstanding debt — LTV falls as value grows.">Loan-to-value &amp; portfolio value</SectionTitle>
          <Card><LtvChart series={series} /></Card>
        </div>
        <div>
          <SectionTitle sub="Annualised, net of fee &amp; debt service.">Net income &amp; cashflow</SectionTitle>
          <Card>
            <CashRow label="Gross rental income" value={`+${euro(cf.grossAnnual)}`} note="Rent + option, p.a." />
            <CashRow label={`Platform & management fee (${cf.feePct}%)`} value={`−${euro(cf.fee)}`} negative />
            <CashRow label="Net operating income" value={euro(cf.noi)} strong divider />
            <CashRow label={`Debt service · interest (${cf.ratePct}%)`} value={`−${euro(cf.interest)}`} negative />
            <CashRow label="Net cashflow to equity" value={euro(cf.net)} accent divider note={`≈ ${euro(cf.netMonthly)}/mo`} />
          </Card>
        </div>
      </div>

      {/* Return metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 24 }}>
        <Stat label="Net operating yield" value={`${cf.netYield.toFixed(1)}%`} sub="NOI on portfolio value" />
        <Stat label="Cash-on-cash return" value={`${cf.cashOnCash.toFixed(1)}%`} sub="Net cashflow on equity" />
        <Stat label="Debt service coverage" value={cf.dscr ? `${cf.dscr.toFixed(2)}×` : "—"} sub="NOI ÷ interest" />
      </div>

      {/* Equity/debt + allocation */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }} className="pt-cols">
        <div>
          <SectionTitle>Capital structure</SectionTitle>
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <LegendItem color={P.green} label="Equity" value={euro(k.equity)} />
              <LegendItem color={P.greenTint} border label="Debt" value={euro(k.loan)} right />
            </div>
            <div style={{ display: "flex", height: 24, borderRadius: PRADIUS.sm, overflow: "hidden", border: `1px solid ${P.lineSoft}` }}>
              <div style={{ width: `${100 - k.ltv}%`, background: P.green }} title={`Equity ${euro(k.equity)}`} />
              <div style={{ width: `${k.ltv}%`, background: P.greenTint, borderLeft: `1px solid ${P.line}` }} title={`Debt ${euro(k.loan)}`} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, paddingTop: 12, borderTop: `1px solid ${P.lineSoft}` }}>
              <MiniKpi label="Portfolio value" value={euro(k.currentValue, { compact: true })} />
              <MiniKpi label="Loan-to-value" value={`${k.ltv.toFixed(1)}%`} />
              <MiniKpi label="Equity ratio" value={`${(100 - k.ltv).toFixed(1)}%`} />
            </div>
          </Card>
        </div>
        <div>
          <SectionTitle>Allocation by county</SectionTitle>
          <Card>
            {counties.map((c, i) => (
              <div key={c.county} style={{ marginBottom: i === counties.length - 1 ? 0 : 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5 }}>
                  <span style={{ color: P.ink, fontWeight: 500 }}>Co. {c.county}</span>
                  <span style={{ color: P.muted }}>{euro(c.value, { compact: true })} · {Math.round(c.pct)}%</span>
                </div>
                <div style={{ height: 8, background: P.surfaceAlt, borderRadius: PRADIUS.sm, overflow: "hidden", border: `1px solid ${P.lineSoft}` }}>
                  <div style={{ width: `${c.pct}%`, height: "100%", background: P.green }} />
                </div>
              </div>
            ))}
          </Card>
        </div>
        <style>{`@media (max-width: 820px){ .pt-cols { grid-template-columns: 1fr !important; } }`}</style>
      </div>

      {/* Units + right rail */}
      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 26, alignItems: "start" }} className="pt-cols2">
        <div>
          <SectionTitle action="View portfolio →" href="/partner/portfolio">Portfolio units</SectionTitle>
          <Card pad={0} style={{ overflow: "hidden" }}>
            {properties.map((p, i) => {
              const meta = STATUS_META[p.status] || {};
              return (
                <Link key={p.id} href={`/partner/portfolio/${p.id}`} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 16px", borderTop: i ? `1px solid ${P.lineSoft}` : "none", textDecoration: "none" }}>
                  <div style={{ width: 68, height: 48, borderRadius: 10, background: p.tone || P.greenTint, flexShrink: 0, overflow: "hidden" }}>
                    {p.photo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: PSERIF, fontSize: 15.5, fontWeight: 500, color: P.ink }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: P.muted }}>{p.town}, Co. {p.county} · {p.occupier || "Available"}</div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: P.ink, fontFamily: PSERIF }}>{euro(p.currentValue, { compact: true })}</div>
                    <div style={{ fontSize: 11.5, color: P.muted }}>{p.yieldPct}% yield</div>
                  </div>
                  <div style={{ flexShrink: 0, width: 88, textAlign: "right" }}><Tag tone={meta.tone}>{meta.label}</Tag></div>
                </Link>
              );
            })}
          </Card>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div>
            <SectionTitle>Upcoming milestones</SectionTitle>
            <Card pad={0} style={{ overflow: "hidden" }}>
              {milestones.length === 0 && <div style={{ padding: 16 }}><Muted>No upcoming milestones.</Muted></div>}
              {milestones.map((m, i) => (
                <div key={m.propertyId + m.id} style={{ display: "flex", gap: 12, padding: "12px 16px", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
                  <div style={{ width: 42, textAlign: "center", flexShrink: 0 }}>
                    <div style={{ fontSize: 11, color: P.muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>{fmtDate(m.date).split(" ")[1]}</div>
                    <div style={{ fontFamily: PSERIF, fontSize: 18, color: P.ink, lineHeight: 1 }}>{new Date(m.date).getDate()}</div>
                  </div>
                  <div style={{ minWidth: 0, borderLeft: `1px solid ${P.lineSoft}`, paddingLeft: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: P.ink }}>{m.label}</div>
                    <div style={{ fontSize: 11.5, color: P.muted }}>{m.propertyName} · {MILESTONE_TYPE_LABEL[m.type] || "Milestone"} · {new Date(m.date).getFullYear()}</div>
                  </div>
                </div>
              ))}
            </Card>
          </div>

          <div>
            <SectionTitle>Recent activity</SectionTitle>
            <Card pad={0} style={{ overflow: "hidden" }}>
              {(activity || []).length === 0 && <div style={{ padding: 16 }}><Muted>No recent activity.</Muted></div>}
              {(activity || []).slice(0, 5).map((a, i) => (
                <div key={a.id} style={{ display: "flex", gap: 11, padding: "12px 16px", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
                  <span style={{ width: 7, height: 7, borderRadius: 999, background: dotColor(a.type), marginTop: 6, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 12.8, color: P.ink, lineHeight: 1.45 }}>{a.text}</div>
                    <div style={{ fontSize: 11, color: P.muted, marginTop: 2 }}>{fmtDate(a.date)}</div>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      </div>

      <style>{`@media (max-width: 900px){ .pt-cols2 { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

// ── Rolling LTV + value chart (inline SVG, dual axis) ────────────────────────
function LtvChart({ series }) {
  if (!series || series.length < 2) return <Muted>Not enough data to chart yet.</Muted>;
  const W = 760, H = 200, padL = 56, padR = 46, padT = 16, padB = 28;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const maxVal = Math.max(...series.map((p) => p.value)) * 1.08;
  const maxLtv = Math.min(100, Math.ceil(Math.max(...series.map((p) => p.ltv)) / 10) * 10 + 10);
  const n = series.length;
  const bandW = plotW / n;
  const barW = Math.min(46, bandW * 0.5);
  const x = (i) => padL + bandW * i + bandW / 2;
  const yVal = (v) => padT + plotH - (v / maxVal) * plotH;
  const yLtv = (v) => padT + plotH - (v / maxLtv) * plotH;
  const gridVals = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxVal);
  const linePts = series.map((p, i) => `${x(i)},${yLtv(p.ltv)}`).join(" ");

  return (
    <div>
      {/* Legend */}
      <div style={{ display: "flex", gap: 20, marginBottom: 8, fontSize: 12, color: P.muted }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><span style={{ width: 12, height: 12, background: P.greenTint, border: `1px solid ${P.line}`, display: "inline-block" }} /> Portfolio value</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><span style={{ width: 16, height: 2, background: P.green, display: "inline-block" }} /> Loan-to-value (%)</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", height: "auto" }} role="img" aria-label="Rolling loan-to-value and portfolio value by year">
        {/* Gridlines + left axis (value) */}
        {gridVals.map((v, i) => (
          <g key={i}>
            <line x1={padL} y1={yVal(v)} x2={W - padR} y2={yVal(v)} stroke={P.lineSoft} strokeWidth="1" />
            <text x={padL - 8} y={yVal(v) + 4} textAnchor="end" fontSize="11" fill={P.muted} fontFamily="var(--font-poppins)">{euro(v, { compact: true })}</text>
          </g>
        ))}
        {/* Right axis (LTV) */}
        {[0, maxLtv / 2, maxLtv].map((v, i) => (
          <text key={i} x={W - padR + 8} y={yLtv(v) + 4} textAnchor="start" fontSize="11" fill={P.muted} fontFamily="var(--font-poppins)">{Math.round(v)}%</text>
        ))}
        {/* Value bars */}
        {series.map((p, i) => (
          <rect key={i} x={x(i) - barW / 2} y={yVal(p.value)} width={barW} height={padT + plotH - yVal(p.value)} fill={P.greenTint} stroke={P.line} strokeWidth="1" rx="1" />
        ))}
        {/* LTV line */}
        <polyline points={linePts} fill="none" stroke={P.green} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {series.map((p, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={yLtv(p.ltv)} r="4" fill={P.green} />
            <text x={x(i)} y={yLtv(p.ltv) - 10} textAnchor="middle" fontSize="11" fontWeight="600" fill={P.ink} fontFamily="var(--font-poppins)">{p.ltv.toFixed(0)}%</text>
          </g>
        ))}
        {/* X axis labels */}
        {series.map((p, i) => (
          <text key={i} x={x(i)} y={H - 12} textAnchor="middle" fontSize="11.5" fill={P.muted} fontFamily="var(--font-poppins)">{p.year}</text>
        ))}
      </svg>
    </div>
  );
}

function Head({ label, value, sub }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: P.greenBright }}>{label}</div>
      <div style={{ fontFamily: PSERIF, fontSize: 30, fontWeight: 500, color: "#fff", marginTop: 8, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#B9C7DA", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}
function Divider() { return <div style={{ width: 1, background: "rgba(255,255,255,0.12)", alignSelf: "stretch" }} />; }
function LegendItem({ color, border, label, value, right }) {
  return (
    <div style={{ textAlign: right ? "right" : "left" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, justifyContent: right ? "flex-end" : "flex-start" }}>
        <span style={{ width: 11, height: 11, background: color, border: border ? `1px solid ${P.line}` : "none", display: "inline-block" }} />
        <span style={{ fontSize: 12, color: P.muted }}>{label}</span>
      </div>
      <div style={{ fontFamily: PSERIF, fontSize: 19, fontWeight: 500, color: P.ink, marginTop: 4 }}>{value}</div>
    </div>
  );
}
function MiniKpi({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: P.muted }}>{label}</div>
      <div style={{ fontSize: 14.5, fontWeight: 600, color: P.ink, marginTop: 3 }}>{value}</div>
    </div>
  );
}
function CashRow({ label, value, note, negative, strong, accent, divider }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, padding: "11px 0", borderTop: divider ? `1px solid ${P.line}` : "none", marginTop: divider ? 2 : 0 }}>
      <span style={{ fontSize: strong || accent ? 14 : 13, fontWeight: strong || accent ? 600 : 400, color: strong || accent ? P.ink : P.body }}>{label}</span>
      <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>
        <span style={{ fontFamily: PSERIF, fontSize: accent ? 20 : strong ? 17 : 14.5, fontWeight: 600, color: accent ? P.green : negative ? P.muted : P.ink }}>{value}</span>
        {note && <span style={{ display: "block", fontSize: 11, color: P.muted, marginTop: 2 }}>{note}</span>}
      </span>
    </div>
  );
}
function BigKpi({ label, value, sub }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: P.muted }}>{label}</div>
      <div style={{ fontFamily: PSERIF, fontSize: 26, fontWeight: 500, color: P.ink, marginTop: 5, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: P.muted, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}
function dotColor(type) {
  return { payment: P.green, milestone: P.blue, document: P.amber, valuation: P.greenBright }[type] || P.muted;
}

// Up to 3 things the partner should action right now, in priority order:
// unconfirmed received payments → milestones actively in progress → upcoming
// milestone within 30 days → newly-shared documents (last 7 days).
function attentionItems(ctx) {
  const items = [];
  const now = new Date();
  const in30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const sevenAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Payments Homely has marked due that the partner hasn't yet confirmed.
  const dueUnconfirmed = (ctx.properties || [])
    .flatMap((p) => (p.paymentSchedule || []).map((s) => ({ ...s, propertyId: p.id })))
    .filter((s) => s.status === "due" && !isMarkedPaid(s.id));
  if (dueUnconfirmed.length) {
    items.push({
      kind: "payments",
      tone: "amber",
      title: `${dueUnconfirmed.length} payment${dueUnconfirmed.length === 1 ? "" : "s"} to confirm`,
      blurb: "Mark received or email the Homely team if there's a hold-up.",
      href: "/partner/payments",
    });
  }

  // Milestones actively in progress — show the one that moved most recently.
  const inProgress = (ctx.properties || [])
    .flatMap((p) => (p.milestones || []).filter((m) => m.status === "in-progress").map((m) => ({ ...m, propertyId: p.id, propertyName: p.name })))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  if (inProgress[0]) {
    const m = inProgress[0];
    items.push({
      kind: "in-progress",
      tone: "info",
      title: `${m.label} in progress`,
      blurb: `${m.propertyName} — updates land on the property page.`,
      href: `/partner/portfolio/${m.propertyId}`,
    });
  }

  // Upcoming milestones in the next 30 days.
  const upcoming = (ctx.properties || [])
    .flatMap((p) => (p.milestones || []).filter((m) => m.status === "upcoming").map((m) => ({ ...m, propertyId: p.id, propertyName: p.name })))
    .filter((m) => { const d = new Date(m.date); return d >= now && d <= in30; })
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  if (upcoming[0] && items.length < 3) {
    const m = upcoming[0];
    const whenStr = new Date(m.date).toLocaleDateString("en-IE", { day: "numeric", month: "short" });
    const rest = upcoming.length - 1;
    items.push({
      kind: "upcoming",
      tone: "info",
      title: `${m.label} on ${whenStr}`,
      blurb: `${m.propertyName}${rest > 0 ? ` · +${rest} more in next 30 days` : ""}`,
      href: `/partner/portfolio/${m.propertyId}`,
    });
  }

  // New documents in the data room in the last 7 days.
  const newDocs = (ctx.documents || []).filter((d) => d.date && new Date(d.date) >= sevenAgo);
  if (newDocs.length && items.length < 3) {
    items.push({
      kind: "docs",
      tone: "info",
      title: `${newDocs.length} new document${newDocs.length === 1 ? "" : "s"} shared`,
      blurb: `In your data room in the last 7 days.`,
      href: "/partner/documents",
    });
  }

  return items.slice(0, 3);
}

function IconBell() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={P.amber} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.7 21a2 2 0 0 1-3.4 0"/>
    </svg>
  );
}
