"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { P, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Tag, H, Eyebrow, Muted, SectionTitle, EmptyState, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, portfolioKpis, upcomingMilestones, STATUS_META, MILESTONE_TYPE_LABEL } from "@/lib/partners";

export default function PartnerOverview() {
  const [ctx, setCtx] = useState(null);
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const { partner, properties, activity } = ctx;

  if (properties.length === 0) {
    const rm = partner?.relationshipManager;
    return (
      <div>
        <Eyebrow>Portfolio overview</Eyebrow>
        <H size={34} as="h1" style={{ margin: "8px 0 24px" }}>Welcome, {partner?.contact?.split(" ")[0] || partner?.name}</H>
        <EmptyState title="No properties assigned yet"
          message={`Your portfolio will appear here as soon as ${rm || "your Homely relationship manager"} adds your first property. You'll then track income, value, occupiers and milestones.`}
          action={rm ? <a href={`mailto:${partner?.rmEmail || "partners@ownhomely.com"}`} style={{ color: P.green, fontWeight: 600, fontSize: 13, textDecoration: "none" }}>Contact {rm} →</a> : null} />
      </div>
    );
  }

  const k = portfolioKpis(properties);
  const milestones = upcomingMilestones(properties, 5);

  return (
    <div>
      <Eyebrow>Portfolio overview</Eyebrow>
      <H size={34} as="h1" style={{ margin: "8px 0 4px" }}>Welcome back, {partner?.contact?.split(" ")[0] || partner?.name}</H>
      <Muted style={{ marginBottom: 22 }}>{partner?.name} · {properties.length} {properties.length === 1 ? "property" : "properties"} in the Homely programme</Muted>

      {/* Headline band */}
      <div style={{ background: P.greenDark, borderRadius: PRADIUS.md, padding: "24px 26px", color: "#fff", marginBottom: 16, display: "flex", gap: 40, flexWrap: "wrap" }}>
        <Head label="Income to date" value={euro(k.incomeToDate)} />
        <Divider />
        <Head label="Total expected income" value={euro(k.expectedIncome)} sub="Over contracted terms" />
        <Divider />
        <Head label="Current portfolio value" value={euro(k.currentValue)} sub={`${k.growth >= 0 ? "+" : ""}${k.growth.toFixed(1)}% projected`} />
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 26 }}>
        <Stat label="Projected portfolio value" value={euro(k.projectedValue)} />
        <Stat label="Portfolio yield" value={`${k.yieldPct.toFixed(1)}%`} sub="Blended, per annum" />
        <Stat label="No. of units" value={k.units} sub="Across the portfolio" />
        <Stat label="Expected income" value={euro(k.expectedIncome, { compact: true })} sub="Full contracted value" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 26, alignItems: "start" }} className="pt-cols">
        {/* Portfolio units */}
        <div>
          <SectionTitle action="View portfolio →" href="/partner/portfolio">Portfolio units</SectionTitle>
          <Card pad={0} style={{ overflow: "hidden" }}>
            {properties.map((p, i) => {
              const meta = STATUS_META[p.status] || {};
              return (
                <Link key={p.id} href={`/partner/portfolio/${p.id}`} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 16px", borderTop: i ? `1px solid ${P.lineSoft}` : "none", textDecoration: "none" }}>
                  <div style={{ width: 60, height: 46, borderRadius: PRADIUS.sm, background: p.tone || P.greenTint, flexShrink: 0, overflow: "hidden" }}>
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

        {/* Right rail */}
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
                  <span style={{ width: 7, height: 7, borderRadius: PRADIUS.sm, background: dotColor(a.type), marginTop: 6, flexShrink: 0 }} />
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

function Head({ label, value, sub }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: P.greenBright }}>{label}</div>
      <div style={{ fontFamily: PSERIF, fontSize: 30, fontWeight: 500, color: "#fff", marginTop: 8, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#B9CCC0", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}
function Divider() {
  return <div style={{ width: 1, background: "rgba(255,255,255,0.12)", alignSelf: "stretch" }} className="pt-hidesm" />;
}
function dotColor(type) {
  return { payment: P.green, milestone: P.blue, document: P.amber, valuation: P.greenBright }[type] || P.muted;
}
