"use client";

import { useMemo, useState } from "react";
import { euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { computePlan, priceForMonthly } from "@/lib/calculator";

// Mirrors homely-website's RentVsHomelyCalculator — "Renting vs owning" tab.
// Shows total rent paid vs value built, side-by-side.

const RENT_GROWTH = 0.02;

export function RentVsHomelyCalculator() {
  const [rent, setRent] = useState(2000);
  const [termYears, setTermYears] = useState(4);

  const { rentPaid, valueBuilt, price } = useMemo(() => {
    const p = Math.round(priceForMonthly(rent) / 1000) * 1000;
    const plan = computePlan({ homePrice: p, termYears });
    let paid = 0;
    for (let y = 0; y < termYears; y++) paid += rent * 12 * Math.pow(1 + RENT_GROWTH, y);
    return { price: p, rentPaid: Math.round(paid), valueBuilt: plan.paymentDiscount };
  }, [rent, termYears]);

  const max = Math.max(rentPaid, valueBuilt, 1);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 20 }} className="hm-calc-grid">
        {/* Inputs */}
        <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: 22 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: C.navy }}>Your rent today</div>
          <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>See what carries on paying rent, versus building towards owning.</div>

          <div style={{ marginTop: 18 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: C.body }}>Current monthly rent</label>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600, color: C.navy }}>{euro(rent)}</span>
            </div>
            <input type="range" aria-label="Current monthly rent" min={800} max={4000} step={50} value={rent} onChange={(e) => setRent(Number(e.target.value))} style={{ marginTop: 6, width: "100%", accentColor: C.green }} />
          </div>

          <div style={{ marginTop: 18 }}>
            <label style={{ fontSize: 13, fontWeight: 500, color: C.body }}>Over</label>
            <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
              {[3, 4, 5].map((t) => (
                <button key={t} type="button" onClick={() => setTermYears(t)} aria-pressed={termYears === t}
                  style={{ height: 42, flex: 1, borderRadius: RADIUS.md, cursor: "pointer", fontFamily: FONT, fontSize: 13, fontWeight: 500,
                    border: `1px solid ${termYears === t ? C.green : C.greenTint}`,
                    background: termYears === t ? C.green : C.greenTint,
                    color: termYears === t ? "#fff" : C.greenDark, transition: "background .15s ease" }}>
                  {t} years
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 18, background: C.paper, borderRadius: RADIUS.md, padding: 14, fontSize: 11.5, color: C.muted, lineHeight: 1.55 }}>
            At {euro(rent)}/month, a similar monthly outlay through Homely puts you in a home worth around <strong style={{ color: C.navy }}>{euro(price)}</strong> that you're on track to buy.
          </div>
        </div>

        {/* Comparison */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="hm-compare-grid">
          {/* Renting */}
          <div style={{ display: "flex", flexDirection: "column", background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: 22 }}>
            <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: RADIUS.md, background: C.neutralPill, color: C.muted, fontSize: 20 }}>↘</span>
            <div style={{ marginTop: 14, fontSize: 15, fontWeight: 600, color: C.navy }}>Carry on renting</div>
            <div style={{ marginTop: 2, fontSize: 12.5, color: C.muted }}>Rent paid over {termYears} years</div>
            <div style={{ marginTop: 10, fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 700, color: C.navy, letterSpacing: "-0.02em" }}>{euro(rentPaid)}</div>
            <div style={{ marginTop: 10, height: 8, borderRadius: 999, background: C.neutralPill, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(rentPaid / max) * 100}%`, background: C.sage, borderRadius: 999, transition: "width .3s ease" }} />
            </div>
            <div style={{ marginTop: "auto", paddingTop: 16, fontSize: 13, fontWeight: 500, color: C.muted }}>Gone, and you still don't own a home.</div>
          </div>

          {/* Homely */}
          <div style={{ display: "flex", flexDirection: "column", background: C.greenDeep, color: "#fff", borderRadius: RADIUS.lg, padding: 22 }}>
            <span style={{ display: "grid", placeItems: "center", width: 40, height: 40, borderRadius: RADIUS.md, background: C.green, color: "#fff", fontSize: 20 }}>↗</span>
            <div style={{ marginTop: 14, fontSize: 15, fontWeight: 600 }}>With Homely</div>
            <div style={{ marginTop: 2, fontSize: 12.5, color: "rgba(255,255,255,0.8)" }}>Value built from your payments</div>
            <div style={{ marginTop: 10, fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 700, color: C.greenMid, letterSpacing: "-0.02em" }}>{euro(valueBuilt)}</div>
            <div style={{ marginTop: 10, height: 8, borderRadius: 999, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(valueBuilt / max) * 100}%`, background: C.greenMid, borderRadius: 999, transition: "width .3s ease" }} />
            </div>
            <div style={{ marginTop: "auto", paddingTop: 16, fontSize: 13, fontWeight: 500, color: "rgba(255,255,255,0.9)" }}>
              A discount towards buying a <strong style={{ color: "#fff" }}>{euro(price)}</strong> home you live in from day one.
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14, fontSize: 11, color: C.muted, lineHeight: 1.55 }}>
        Assumes your rent rises 2% a year. With Homely you'd also build a value-uplift discount — a share of any growth in the home's value over your term — on top of the figure shown. Figures are indicative.
      </div>

      <style>{`@media (max-width: 560px){ .hm-compare-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
