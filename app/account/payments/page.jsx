"use client";

import { useEffect, useState } from "react";
import { Card, Pill, H, Muted, Eyebrow, Stat, SectionTitle, euro } from "@/components/ui/kit";
import { C } from "@/lib/theme";
import { getFinancials } from "@/lib/data/payments";

export default function PaymentsPage() {
  const [fin, setFin] = useState(null);
  useEffect(() => { getFinancials().then(setFin); }, []);
  if (!fin) return null;
  const { summary, activity, schedule } = fin;
  const fmt = (iso) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Payments</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4, marginBottom: 18 }}>Payments</H>

      {/* Summary tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 18 }}>
        <Stat label="Monthly payment" value={euro(summary.monthlyPayment)} sub={`Next due ${fmt(summary.nextDue)}`} />
        <Stat label="Option fee to date" value={euro(summary.optionFeeToDate)} info="Payments that count towards buying your home" />
        <Stat label="Discounts built" value={euro(summary.discountsBuilt)} sub={summary.discountsNote} />
        <Stat label="Estimated value" value={euro(summary.estimatedValue)} sub={`+${summary.valueGrowthPct}% since you moved in`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }} className="hm-two-col">
        {/* Activity ledger */}
        <Card pad={20}>
          <SectionTitle>Payment history</SectionTitle>
          <div>
            {activity.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: i < activity.length - 1 ? `1px solid ${C.lineSoft}` : "none" }}>
                <span style={{ width: 82, flexShrink: 0, fontSize: 12, color: C.muted }}>{fmt(a.date)}</span>
                <span style={{ flex: 1, fontSize: 13.5, color: C.ink }}>{a.label}</span>
                <span style={{ fontSize: 13, color: C.body, width: 56, textAlign: "right" }}>{a.amount ? euro(a.amount) : "—"}</span>
                <Pill tone={a.tone}>{a.status}</Pill>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming */}
        <Card pad={20} style={{ alignSelf: "flex-start" }}>
          <SectionTitle>Upcoming</SectionTitle>
          {schedule.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 0", borderBottom: i < schedule.length - 1 ? `1px solid ${C.lineSoft}` : "none" }}>
              <div>
                <div style={{ fontSize: 13.5, color: C.ink }}>{s.label}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{fmt(s.date)}</div>
              </div>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: C.navy }}>{euro(s.amount)}</span>
            </div>
          ))}
          <Muted size={11.5} style={{ marginTop: 12 }}>Payments are collected by direct debit on the 1st of each month.</Muted>
        </Card>
      </div>

      <style>{`@media (max-width: 820px){ .hm-two-col{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
