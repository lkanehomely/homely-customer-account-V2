"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { P, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Pill, H, Eyebrow, Muted, Bar, SectionTitle, EmptyState, Figure, euro, fmtDate } from "@/components/partner/kit";
import { P as PP, PRADIUS as PPR } from "@/lib/partnerTheme";
import { getPartnerContext, portfolioKpis, allPayments, upcomingMilestones, milestoneProgress, STATUS_META } from "@/lib/partners";

export default function PartnerOverview() {
  const [ctx, setCtx] = useState(null);
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const { partner, properties, activity } = ctx;

  // Real partner with nothing assigned yet — clean empty state, never sample data.
  if (properties.length === 0) {
    const rm = partner?.relationshipManager;
    return (
      <div>
        <div style={{ background: `linear-gradient(135deg, ${PP.navy} 0%, ${PP.navyDeep} 100%)`, borderRadius: PPR.xl, padding: "26px 28px", color: "#fff", marginBottom: 22 }}>
          <Eyebrow color={PP.greenBright}>Portfolio overview</Eyebrow>
          <h1 style={{ margin: "8px 0 6px", fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Welcome, {partner?.contact?.split(" ")[0] || partner?.name}</h1>
          <p style={{ margin: 0, color: "#B9C7DA", fontSize: 14, maxWidth: 620, lineHeight: 1.55 }}>{partner?.name} · Homely programme partner</p>
        </div>
        <EmptyState
          title="No developments assigned yet"
          message={`Your portfolio will appear here as soon as ${rm ? rm : "your Homely relationship manager"} assigns your first development. You'll then be able to track construction progress, drawdowns, distributions and milestones.`}
          action={rm ? <a href={`mailto:${partner?.rmEmail || "partners@ownhomely.com"}`} style={{ color: PP.green, fontWeight: 600, fontSize: 13, textDecoration: "none" }}>Contact {rm} →</a> : null}
        />
      </div>
    );
  }

  const k = portfolioKpis(properties);
  const milestones = upcomingMilestones(properties, 4);
  const nextDist = allPayments(properties).filter((p) => p.kind === "distribution" && p.status !== "paid").sort((a, b) => (a.date < b.date ? -1 : 1))[0];

  return (
    <div>
      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${P.navy} 0%, ${P.navyDeep} 100%)`, borderRadius: PRADIUS.xl, padding: "26px 28px", color: "#fff", marginBottom: 22, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -40, top: -40, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(31,184,119,0.25), transparent 70%)" }} />
        <Eyebrow color={P.greenBright}>Portfolio overview</Eyebrow>
        <h1 style={{ margin: "8px 0 6px", fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Welcome back, {partner?.contact?.split(" ")[0] || partner?.name}</h1>
        <p style={{ margin: 0, color: "#B9C7DA", fontSize: 14, maxWidth: 640, lineHeight: 1.55 }}>
          {partner?.name} holds {k.propertiesCount} {k.propertiesCount === 1 ? "development" : "developments"} in the Homely programme.
          {nextDist ? ` Next distribution ${fmtDate(nextDist.date)} · ${euro(nextDist.amount)}.` : ""}
        </p>
        <div style={{ display: "flex", gap: 26, marginTop: 20, flexWrap: "wrap" }}>
          <HeroStat label="Capital committed" value={euro(k.committed, { compact: true })} />
          <HeroStat label="Capital deployed" value={euro(k.deployed, { compact: true })} sub={`${Math.round((k.deployed / (k.committed || 1)) * 100)}% drawn`} />
          <HeroStat label="Portfolio value (your share)" value={euro(k.currentValue, { compact: true })} sub={`${k.gain >= 0 ? "+" : ""}${k.gain.toFixed(1)}% vs entry`} />
          <HeroStat label="Blended yield" value={`${k.blendedYield.toFixed(1)}%`} />
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
        <Stat label="Active developments" value={k.active} sub={`${k.propertiesCount} total in portfolio`} />
        <Stat label="Units in progress" value={k.unitsInProgress} sub="Across active schemes" />
        <Stat label="Distributions YTD" value={euro(k.ytdDistributions, { compact: true })} delta="2026" deltaTone="navy" />
        <Stat label="Next drawdown" value={nextDrawdown(properties)} sub="Scheduled" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 22, alignItems: "start" }} className="pt-cols">
        {/* Portfolio snapshot */}
        <div>
          <SectionTitle action="View portfolio →" href="/partner/portfolio">Your developments</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {properties.map((p) => {
              const meta = STATUS_META[p.status] || {};
              const prog = milestoneProgress(p);
              return (
                <Link key={p.id} href={`/partner/portfolio/${p.id}`} style={{ textDecoration: "none" }}>
                  <Card pad={0} style={{ overflow: "hidden", cursor: "pointer" }}>
                    <div style={{ display: "flex", alignItems: "stretch" }}>
                      <div style={{ width: 6, background: p.tone, flexShrink: 0 }} />
                      <div style={{ padding: "16px 18px", flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                          <div style={{ minWidth: 0 }}>
                            <H size={16}>{p.name}</H>
                            <Muted size={12.5} style={{ marginTop: 2 }}>{p.town}, Co. {p.county} · {p.type} · {p.units} units</Muted>
                          </div>
                          <Pill tone={meta.tone}>{meta.label}</Pill>
                        </div>
                        <div style={{ display: "flex", gap: 22, marginTop: 14, flexWrap: "wrap" }}>
                          <Mini label="Committed" value={euro(p.capital.committed, { compact: true })} />
                          <Mini label="Ownership" value={`${p.capital.ownershipPct}%`} />
                          <Mini label="Proj. yield" value={`${p.capital.projectedYieldPct}%`} />
                          <Mini label="Applicant" value={p.applicant?.name || "—"} />
                        </div>
                        <div style={{ marginTop: 14 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: P.muted, marginBottom: 5 }}>
                            <span>Build progress</span><span style={{ fontWeight: 600, color: P.ink }}>{prog}%</span>
                          </div>
                          <Bar pct={prog} />
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right rail */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div>
            <SectionTitle action="All payments →" href="/partner/payments">Upcoming milestones</SectionTitle>
            <Card>
              {milestones.length === 0 && <Muted>No upcoming milestones.</Muted>}
              {milestones.map((m, i) => (
                <div key={m.propertyId + m.id} style={{ display: "flex", gap: 12, padding: "10px 0", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: m.status === "in-progress" ? P.greenTint : P.navyTint, color: m.status === "in-progress" ? P.greenDark : P.navy, display: "grid", placeItems: "center", flexShrink: 0, fontSize: 12, fontWeight: 700 }}>
                    {fmtDate(m.date).split(" ")[1]}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: P.ink }}>{m.label}</div>
                    <div style={{ fontSize: 11.5, color: P.muted }}>{m.propertyName} · {fmtDate(m.date)}{m.status === "in-progress" ? " · in progress" : ""}</div>
                  </div>
                </div>
              ))}
            </Card>
          </div>

          <div>
            <SectionTitle>Recent activity</SectionTitle>
            <Card>
              {(activity || []).length === 0 && <Muted>No recent activity.</Muted>}
              {(activity || []).slice(0, 5).map((a, i) => (
                <div key={a.id} style={{ display: "flex", gap: 11, padding: "10px 0", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: dotColor(a.type), marginTop: 6, flexShrink: 0 }} />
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

      <style>{`@media (max-width: 900px){ .pt-cols { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function HeroStat({ label, value, sub }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#7E90A8" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "#fff", marginTop: 5, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 11.5, color: P.greenBright, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: P.muted }}>{label}</div>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: P.ink, marginTop: 3 }}>{value}</div>
    </div>
  );
}

function dotColor(type) {
  return { distribution: P.green, milestone: P.blue, report: P.amber, applicant: P.navySoft }[type] || P.muted;
}

function nextDrawdown(properties) {
  const next = properties
    .flatMap((p) => p.payments)
    .filter((p) => p.kind === "drawdown" && p.status === "scheduled")
    .sort((a, b) => (a.date < b.date ? -1 : 1))[0];
  return next ? euro(next.amount, { compact: true }) : "—";
}
