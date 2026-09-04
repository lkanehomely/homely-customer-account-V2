"use client";

import { useEffect, useState } from "react";
import { Card, Pill, H, Muted, Eyebrow, Stat, Figure, SectionTitle, euro } from "@/components/ui/kit";
import { Count } from "@/components/fx";
import { C, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { getFinancials } from "@/lib/data/payments";

export default function PaymentsPage() {
  const [fin, setFin] = useState(null);
  useEffect(() => { getFinancials().then(setFin); }, []);
  if (!fin) return null;
  const { summary, activity, schedule } = fin;
  const fmt = (iso) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });

  const { paymentsMade, termMonths } = summary;
  const toGo = termMonths - paymentsMade;

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Payments</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4, marginBottom: 18 }}>Payments</H>

      {/* Monthly payment tracker */}
      <Card style={{ marginBottom: 18 }} pad={22}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
          <div>
            <Eyebrow>Your monthly payment</Eyebrow>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
              <Figure size={34}>{euro(summary.monthlyPayment)}</Figure>
              <span style={{ fontSize: 14, color: C.muted }}>/mo, all in</span>
            </div>
            <Muted size={12.5} style={{ marginTop: 2 }}>{euro(summary.rent)} rent + {euro(summary.option)} option payment · next due {fmt(summary.nextDue)}</Muted>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.green }}>
              <Count value={paymentsMade} /> <span style={{ color: C.muted, fontWeight: 500, fontSize: 15 }}>of {termMonths}</span>
            </div>
            <Muted size={12}>payments made · {toGo} to go</Muted>
          </div>
        </div>

        {/* 36-month tracker grid */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {Array.from({ length: termMonths }, (_, i) => {
            const paid = i < paymentsMade;
            const current = i === paymentsMade;
            return (
              <div key={i} title={`Payment ${i + 1}${paid ? " · paid" : current ? " · due next" : ""}`}
                style={{
                  width: 22, height: 22, borderRadius: 6, flex: "0 0 auto",
                  background: paid ? C.green : current ? C.coralSoft : C.paper,
                  border: `1.5px solid ${paid ? C.green : current ? C.coral : C.line}`,
                  display: "grid", placeItems: "center",
                }}>
                {paid && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: 13, color: C.body }}>
            <strong style={{ color: C.green }}>{euro(summary.paidToDate)}</strong> paid to date
          </span>
          <div style={{ display: "flex", gap: 14, fontSize: 11.5, color: C.muted }}>
            <Legend swatch={C.green} label="Paid" />
            <Legend swatch={C.coralSoft} border={C.coral} label="Due next" />
            <Legend swatch={C.paper} border={C.line} label="Upcoming" />
          </div>
        </div>
      </Card>

      {/* The three key figures */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginBottom: 18 }}>
        <Stat label="Option payments to date" value={euro(summary.optionToDate)} sub={`${paymentsMade} × ${euro(summary.option)} · counts towards buying`} />
        <Stat label="Discounts built" value={euro(summary.discountsBuilt)} sub={summary.discountsNote} />
        <Stat label="Estimated value" value={euro(summary.estimatedValue)} sub={`+${summary.valueGrowthPct}% from ${euro(summary.valueAtStart)} at move-in`} />
      </div>

      {/* History + upcoming */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18 }} className="hm-two-col">
        <Card pad={20}>
          <SectionTitle>Payment history</SectionTitle>
          <div>
            {activity.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: i < activity.length - 1 ? `1px solid ${C.lineSoft}` : "none" }}>
                <span style={{ width: 82, flexShrink: 0, fontSize: 12, color: C.muted }}>{fmt(a.date)}</span>
                <span style={{ flex: 1, fontSize: 13.5, color: C.ink }}>{a.label}</span>
                <span style={{ fontSize: 13, color: C.body, width: 60, textAlign: "right" }}>{a.amount ? euro(a.amount) : "—"}</span>
                <Pill tone={a.tone}>{a.status}</Pill>
              </div>
            ))}
          </div>
        </Card>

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
          <Muted size={11.5} style={{ marginTop: 12 }}>Collected by direct debit on the 1st of each month.</Muted>
        </Card>
      </div>

      <style>{`@media (max-width: 820px){ .hm-two-col{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Legend({ swatch, border, label }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 11, height: 11, borderRadius: 3, background: swatch, border: `1.5px solid ${border || swatch}` }} />
      {label}
    </span>
  );
}
