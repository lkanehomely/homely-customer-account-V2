"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { P, PRADIUS } from "@/lib/partnerTheme";
import { Card, Stat, Pill, H, Eyebrow, Muted, Bar, SectionTitle, euro, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, milestoneProgress, STATUS_META, APPLICANT_STAGE_LABEL } from "@/lib/partners";

const PAYMENT_KIND = {
  drawdown: { label: "Drawdown", tone: "navy" },
  distribution: { label: "Distribution", tone: "green" },
  return: { label: "Return", tone: "green" },
};
const PAYMENT_STATUS = {
  paid: { label: "Paid", tone: "green" },
  due: { label: "Due", tone: "amber" },
  scheduled: { label: "Scheduled", tone: "muted" },
  missed: { label: "Overdue", tone: "red" },
};
const MILESTONE_STATUS = {
  done: { tone: "green", ring: P.green },
  "in-progress": { tone: "info", ring: P.blue },
  upcoming: { tone: "muted", ring: P.line },
};

export default function PartnerPropertyDetail() {
  const { id } = useParams();
  const [ctx, setCtx] = useState(null);
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const p = ctx.properties.find((x) => x.id === id);
  if (!p) return (
    <div>
      <Link href="/partner/portfolio" style={{ color: P.muted, fontSize: 13, textDecoration: "none" }}>← Portfolio</Link>
      <Card style={{ marginTop: 16 }}><Muted>This development isn&apos;t in your portfolio.</Muted></Card>
    </div>
  );

  const docs = (ctx.documents || []).filter((d) => d.propertyId === p.id);
  const meta = STATUS_META[p.status] || {};
  const prog = milestoneProgress(p);
  const drawn = Math.round((p.capital.deployed / (p.capital.committed || 1)) * 100);
  const gain = p.valuation.entry ? ((p.valuation.current - p.valuation.entry) / p.valuation.entry) * 100 : 0;

  return (
    <div>
      <Link href="/partner/portfolio" style={{ color: P.muted, fontSize: 13, textDecoration: "none" }}>← Portfolio</Link>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, margin: "12px 0 22px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: `linear-gradient(120deg, ${p.tone}, ${P.navy})`, flexShrink: 0 }} />
          <div>
            <Eyebrow>{p.type}</Eyebrow>
            <H size={24} as="h1" style={{ margin: "3px 0" }}>{p.name}</H>
            <Muted size={13}>{p.town}, Co. {p.county} · {p.beds} · {p.units} units</Muted>
          </div>
        </div>
        <Pill tone={meta.tone}>{meta.label}</Pill>
      </div>

      {/* Capital KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))", gap: 14, marginBottom: 22 }}>
        <Stat label="Committed" value={euro(p.capital.committed, { compact: true })} sub={`${p.capital.termMonths}-month term`} />
        <Stat label="Deployed" value={euro(p.capital.deployed, { compact: true })} sub={`${drawn}% drawn`} />
        <Stat label="Ownership" value={`${p.capital.ownershipPct}%`} sub="Equity share" />
        <Stat label="Proj. yield" value={`${p.capital.projectedYieldPct}%`} sub="Per annum" />
        <Stat label="Value (your share)" value={euro(p.valuation.current * (p.capital.ownershipPct / 100), { compact: true })} delta={`${gain >= 0 ? "+" : ""}${gain.toFixed(1)}%`} deltaTone={gain >= 0 ? "green" : "red"} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 22, alignItems: "start" }} className="pt-cols">
        {/* Left: progress + payments */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {/* Build progress */}
          <div>
            <SectionTitle sub={`${prog}% complete · last update ${fmtDate(p.lastUpdate)}`}>Construction progress</SectionTitle>
            <Card>
              <Bar pct={prog} height={10} />
              <div style={{ marginTop: 20, position: "relative" }}>
                {p.milestones.map((m, i) => {
                  const ms = MILESTONE_STATUS[m.status] || MILESTONE_STATUS.upcoming;
                  const last = i === p.milestones.length - 1;
                  return (
                    <div key={m.id} style={{ display: "flex", gap: 14, position: "relative", paddingBottom: last ? 0 : 18 }}>
                      {!last && <div style={{ position: "absolute", left: 8, top: 18, bottom: 0, width: 2, background: m.status === "done" ? P.green : P.line }} />}
                      <div style={{ width: 18, height: 18, borderRadius: 999, flexShrink: 0, marginTop: 1, background: m.status === "upcoming" ? "#fff" : ms.ring, border: `2px solid ${ms.ring}`, display: "grid", placeItems: "center", zIndex: 1 }}>
                        {m.status === "done" && <span style={{ color: "#fff", fontSize: 10, fontWeight: 900, lineHeight: 1 }}>✓</span>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                          <span style={{ fontSize: 13.5, fontWeight: 600, color: m.status === "upcoming" ? P.muted : P.ink }}>{m.label}</span>
                          <span style={{ fontSize: 12, color: P.muted }}>{fmtDate(m.date)}</span>
                        </div>
                        {m.status === "in-progress" && <span style={{ fontSize: 11.5, color: P.blue, fontWeight: 600 }}>In progress</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Payments for this property */}
          <div>
            <SectionTitle action="All payments →" href="/partner/payments">Capital & distributions</SectionTitle>
            <Card pad={0} style={{ overflow: "hidden" }}>
              {p.payments.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((pay, i) => {
                const kind = PAYMENT_KIND[pay.kind] || {};
                const st = PAYMENT_STATUS[pay.status] || {};
                const outflow = pay.kind === "drawdown";
                return (
                  <div key={pay.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "13px 18px", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: P.ink }}>{pay.label}</div>
                      <div style={{ fontSize: 11.5, color: P.muted, marginTop: 2, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        {fmtDate(pay.date)} <Pill tone={kind.tone}>{kind.label}</Pill>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontSize: 14.5, fontWeight: 700, color: outflow ? P.ink : P.greenDark }}>{outflow ? "−" : "+"}{euro(pay.amount)}</div>
                      <div style={{ marginTop: 3 }}><Pill tone={st.tone}>{st.label}</Pill></div>
                    </div>
                  </div>
                );
              })}
            </Card>
          </div>
        </div>

        {/* Right: applicant + valuation + docs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {p.applicant && (
            <div>
              <SectionTitle>Assigned applicant</SectionTitle>
              <Card>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 44, height: 44, borderRadius: 999, background: P.navy, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 15 }}>
                    {p.applicant.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 650, color: P.ink }}>{p.applicant.name}</div>
                    <div style={{ marginTop: 3 }}><Pill tone="navy">{APPLICANT_STAGE_LABEL[p.applicant.stage] || p.applicant.stage}</Pill></div>
                  </div>
                </div>
                <div style={{ marginTop: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, color: P.muted, marginBottom: 5 }}>
                    <span>Applicant journey</span><span style={{ fontWeight: 600, color: P.ink }}>{p.applicant.progressPct}%</span>
                  </div>
                  <Bar pct={p.applicant.progressPct} />
                </div>
                <div style={{ marginTop: 16, paddingTop: 14, borderTop: `1px solid ${P.lineSoft}`, display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: P.muted }}>Target move-in</span>
                  <span style={{ fontWeight: 600, color: P.ink }}>{fmtDate(p.applicant.moveInDate)}</span>
                </div>
                <Muted size={11.5} style={{ marginTop: 12 }}>
                  Applicant identity is shared with partners per the JV data-sharing agreement. Personal documents remain private to Homely.
                </Muted>
              </Card>
            </div>
          )}

          <div>
            <SectionTitle>Valuation</SectionTitle>
            <Card>
              <ValRow label="Entry value" value={euro(p.valuation.entry, { compact: true })} />
              <ValRow label="Current value" value={euro(p.valuation.current, { compact: true })} />
              <ValRow label="GDV (on completion)" value={euro(p.valuation.gdv, { compact: true })} last />
            </Card>
          </div>

          <div>
            <SectionTitle action="All reports →" href="/partner/documents">Documents</SectionTitle>
            <Card pad={0} style={{ overflow: "hidden" }}>
              {docs.length === 0 && <div style={{ padding: 16 }}><Muted>No documents for this development yet.</Muted></div>}
              {docs.map((d, i) => (
                <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 11, padding: "12px 16px", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: P.navyTint, color: P.navy, display: "grid", placeItems: "center", flexShrink: 0, fontSize: 11, fontWeight: 700 }}>PDF</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: P.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.title}</div>
                    <div style={{ fontSize: 11, color: P.muted }}>{d.category} · {fmtDate(d.date)} · {d.size}</div>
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

function ValRow({ label, value, last }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: last ? "none" : `1px solid ${P.lineSoft}`, fontSize: 13.5 }}>
      <span style={{ color: P.muted }}>{label}</span>
      <span style={{ fontWeight: 650, color: P.ink }}>{value}</span>
    </div>
  );
}
