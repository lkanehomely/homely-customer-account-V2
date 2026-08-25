"use client";

import { useMemo, useState } from "react";
import { Card, Button, Pill, H, Muted, euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";

// ── Budget / rent-to-own calculator ──────────────────────────────────────────
// Reuses the model behind the live site's /calculator (value built = all option
// payments + a 20% share of appreciation over the term). On merge, swap this for
// the site's shared calculator component so there's a single source of truth.
// The "Save my plan" action is a profile seam (persist result to the customer).

const APPRECIATION_SHARE = 0.2; // customer's share of home appreciation

function computePlan({ value, rent, option, termYears, growth }) {
  const months = termYears * 12;
  const projectedValue = value * Math.pow(1 + growth / 100, termYears);
  const appreciation = projectedValue - value;
  const shareOfAppreciation = appreciation * APPRECIATION_SHARE;
  const discountOnPayments = option * months; // option payments build toward the buy
  const valueBuilt = discountOnPayments + shareOfAppreciation;
  const monthlyOutlay = rent + option;
  return {
    projectedValue,
    shareOfAppreciation,
    discountOnPayments,
    valueBuilt,
    monthlyOutlay,
    pctOfValue: (valueBuilt / value) * 100,
    termYears,
  };
}

export default function CalculatorPage() {
  const [value, setValue] = useState(350000);
  const [rent, setRent] = useState(1850);
  const [option, setOption] = useState(370);
  const [termYears, setTermYears] = useState(5);
  const [growth, setGrowth] = useState(3);
  const [saved, setSaved] = useState(false);

  const plan = useMemo(
    () => computePlan({ value, rent, option, termYears, growth }),
    [value, rent, option, termYears, growth]
  );

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <H size={24}>See your path to owning</H>
      <Muted size={14} style={{ marginTop: 4, marginBottom: 20 }}>
        Adjust the numbers to match the home you want, and see the value you could build with Homely.
      </Muted>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="hm-calc-grid">
        {/* Inputs */}
        <Card>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.muted, marginBottom: 14 }}>
            Your numbers
          </div>
          <Slider label="Homely value today" value={value} min={150000} max={750000} step={5000} onChange={setValue} format={euro} />
          <Slider label="Estimated monthly rent" value={rent} min={800} max={4000} step={50} onChange={setRent} format={(v) => euro(v) + "/mo"} />
          <Slider label="Estimated monthly option payment" value={option} min={100} max={1200} step={10} onChange={setOption} format={(v) => euro(v) + "/mo"} />

          <div style={{ marginTop: 16, marginBottom: 6, fontSize: 13, fontWeight: 600, color: C.body }}>Term length</div>
          <div style={{ display: "flex", gap: 8 }}>
            {[3, 4, 5].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTermYears(t)}
                style={{
                  flex: 1, padding: "9px 0", borderRadius: RADIUS.md, cursor: "pointer", fontFamily: FONT, fontSize: 13, fontWeight: 600,
                  border: `1px solid ${termYears === t ? C.green : C.line}`, background: termYears === t ? C.green : "#fff", color: termYears === t ? "#fff" : C.body,
                }}
              >
                {t} years
              </button>
            ))}
          </div>

          <div style={{ marginTop: 16 }}>
            <Slider label="Expected annual growth" value={growth} min={0} max={6} step={0.5} onChange={setGrowth} format={(v) => v + "%"} />
          </div>
        </Card>

        {/* Results */}
        <Card style={{ background: C.greenTint, borderColor: "#CDE4D8" }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.greenDark, marginBottom: 6 }}>
            Your rent-to-own plan
          </div>
          <Muted size={11.5} style={{ marginBottom: 16 }}>Indicative only — your real plan is confirmed on application.</Muted>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12.5, color: C.body }}>Estimated value built</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 700, color: C.green, lineHeight: 1.1 }}>{euro(plan.valueBuilt)}</div>
            <Muted size={12} style={{ marginTop: 4 }}>
              ≈ {plan.pctOfValue.toFixed(1)}% of the home's value over {plan.termYears} years, which can count towards your mortgage deposit.
            </Muted>
          </div>

          <Row label="Monthly outlay" value={euro(plan.monthlyOutlay)} />
          <Row label="Projected home value" value={euro(plan.projectedValue)} />
          <Row label="Discount on payments" value={euro(plan.discountOnPayments)} />
          <Row label="Estimated share of appreciation" value={euro(plan.shareOfAppreciation)} last />

          <div style={{ marginTop: 16 }}>
            {saved ? (
              <Pill tone="ok">✓ Plan saved to your account</Pill>
            ) : (
              <Button variant="primary" full onClick={() => setSaved(true)}>Save my plan</Button>
            )}
          </div>
        </Card>
      </div>

      <Muted size={11} style={{ marginTop: 16 }}>
        These figures are indicative and for illustration only. They are not a mortgage illustration, financial advice, or an offer.
        Your actual terms depend on the property, market rent, and your application.
      </Muted>

      <style>{`@media (max-width: 720px){ .hm-calc-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, format }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.body }}>{label}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: C.navy, fontFamily: FONT_DISPLAY }}>{format(value)}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: "100%", accentColor: C.green }}
      />
    </div>
  );
}

function Row({ label, value, last }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: last ? "none" : `1px solid #CDE4D8` }}>
      <span style={{ fontSize: 13, color: C.body }}>{label}</span>
      <span style={{ fontSize: 13.5, fontWeight: 600, color: C.navy }}>{value}</span>
    </div>
  );
}
