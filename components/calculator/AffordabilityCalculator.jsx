"use client";

import { useMemo, useState } from "react";
import { euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { computePlan, planSeries } from "@/lib/calculator";

// Mirrors homely-website's AffordabilityCalculator — "Rent-to-own plan" tab.
// Inputs on the left, dark results panel on the right with a live SVG chart
// of the discount built over the term.

const INCLUDED = [
  "VAT, where it applies on new homes",
  "Legal fees for drafting your tenancy and option agreements",
  "Free mortgage coaching from a registered broker, for your whole programme term",
  "Homely's administration and application costs",
];

export function AffordabilityCalculator({ initialPrice = 400000 }) {
  const [homePrice, setHomePrice] = useState(initialPrice);
  const [termYears, setTermYears] = useState(3);
  const [growth, setGrowth] = useState(3.5);
  const [savings, setSavings] = useState(0);
  const [under25, setUnder25] = useState(false);
  const [saved, setSaved] = useState(false);

  const plan = useMemo(
    () => computePlan({ homePrice, termYears, annualGrowthPct: growth, additionalSavings: savings }),
    [homePrice, termYears, growth, savings],
  );
  const series = useMemo(
    () => planSeries({ homePrice, termYears, annualGrowthPct: growth }),
    [homePrice, termYears, growth],
  );

  const under25Upfront = Math.round(homePrice * 0.01);
  const under25Balance = Math.max(0, plan.initialPayment - under25Upfront);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: 20 }} className="hm-calc-grid">
        {/* Inputs */}
        <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: 22 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: C.navy }}>Your numbers</div>
          <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>Drag the sliders — the plan and chart update live.</div>

          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 18 }}>
            <Slider label="Home price" value={homePrice} min={200000} max={800000} step={5000} onChange={setHomePrice} format={euro} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <MiniTile label={`Initial payment${under25 ? " (under-25)" : ""}`}>
                {under25 ? (
                  <>
                    <span style={{ fontFamily: FONT_DISPLAY, fontSize: 14, fontWeight: 700, color: C.navy }}>{euro(under25Upfront)} now</span>
                    <div style={{ fontSize: 11, color: C.muted }}>+ {euro(under25Balance)} within 6 months</div>
                  </>
                ) : (
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 14, fontWeight: 700, color: C.navy }}>{euro(plan.initialPayment)}</span>
                )}
              </MiniTile>
              <MiniTile label="Monthly payment">
                <span style={{ fontFamily: FONT_DISPLAY, fontSize: 14, fontWeight: 700, color: C.navy }}>{euro(plan.monthlyPayment)}/mo</span>
              </MiniTile>
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.body, marginBottom: 8 }}>Programme term</div>
              <div style={{ display: "flex", gap: 8 }}>
                {[3, 4, 5].map((t) => (
                  <button key={t} type="button" onClick={() => setTermYears(t)} aria-pressed={termYears === t} style={seg(termYears === t)}>
                    {t} years
                  </button>
                ))}
              </div>
            </div>

            <Slider label="Expected annual growth" value={growth} min={2} max={7} step={0.5} onChange={setGrowth} format={(v) => `${v.toFixed(1)}%`} />

            <div>
              <label htmlFor="savings" style={{ fontSize: 13, fontWeight: 600, color: C.body }}>Additional savings during the programme</label>
              <div style={{ marginTop: 6, display: "flex", alignItems: "center", background: "#fff", border: `1px solid ${C.line}`, borderRadius: RADIUS.md, padding: "0 12px" }}>
                <span style={{ fontSize: 13, color: C.muted }}>€</span>
                <input id="savings" type="text" inputMode="numeric"
                  value={savings ? savings.toLocaleString("en-IE") : ""} placeholder="0"
                  onChange={(e) => setSavings(Math.max(0, Number(e.target.value.replace(/[^\d]/g, "")) || 0))}
                  style={{ height: 42, width: "100%", background: "transparent", border: "none", padding: "0 8px", fontSize: 14, color: C.navy, fontFamily: FONT, outline: "none" }} />
              </div>
            </div>

            <button type="button" role="switch" aria-checked={under25} onClick={() => setUnder25((v) => !v)}
              style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between", gap: 12, background: C.greenTint, border: "none", borderRadius: RADIUS.md, padding: "12px 14px", textAlign: "left", cursor: "pointer", fontFamily: FONT }}>
              <span>
                <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: C.navy }}>Under 25 or a key worker?</span>
                <span style={{ display: "block", fontSize: 11.5, color: C.muted, marginTop: 2 }}>Pay 1% now, the balance within 6 months</span>
              </span>
              <span style={{ position: "relative", width: 42, height: 24, borderRadius: 999, background: under25 ? C.green : C.line, flexShrink: 0, transition: "background .15s ease" }}>
                <span style={{ position: "absolute", left: 2, top: 2, width: 20, height: 20, borderRadius: 999, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.15)", transition: "transform .15s ease", transform: under25 ? "translateX(18px)" : "translateX(0)" }} />
              </span>
            </button>
          </div>
        </div>

        {/* Results + chart */}
        <div style={{ background: C.greenDeep, color: "#fff", borderRadius: RADIUS.lg, padding: 22 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Your rent-to-own plan</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)" }}>Indicative · {termYears} years</div>
          </div>

          <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <HeroTile dim label="Total discount built" value={euro(plan.totalDiscount)} sub={`over ${termYears} years`} />
            <HeroTile dim label="Net purchase price" value={euro(plan.purchasePrice)} valueColor={C.greenMid} sub={`vs ${euro(plan.marketValue)} market value`} />
            <HeroTileCream label="Discount off the price" value={`${plan.discountPct}%`} sub="of the home's market value, built over your term" />
          </div>

          <BuildChart series={series} termYears={termYears} />

          <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 11.5 }}>
            <RowDim label="Payment discount" value={euro(plan.paymentDiscount)} />
            <RowDim label="Value uplift discount" value={euro(plan.valueDiscount)} />
          </div>
          <div style={{ marginTop: 6, fontSize: 10.5, color: "rgba(255,255,255,0.6)", lineHeight: 1.4 }}>
            20% of all your payments (including the upfront), plus 20% of any growth above a 2% a year hurdle.
          </div>

          <div style={{ marginTop: 12, background: "rgba(255,255,255,0.06)", borderRadius: RADIUS.md, padding: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11.5, color: "rgba(255,255,255,0.8)" }}>Mortgage required</span>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 700 }}>{euro(plan.mortgageRequired)}</span>
            </div>
            <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 10.5, color: "rgba(255,255,255,0.7)" }}>
              <span>Indicative household income needed at programme end</span>
              <span>{euro(plan.salaryLow)} (4.0×) · {euro(plan.salaryHigh)} (4.5×)</span>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            {saved ? (
              <div style={{ display: "inline-flex", alignItems: "center", background: C.sagePill, color: C.green, borderRadius: 999, padding: "6px 14px", fontSize: 12.5, fontWeight: 600 }}>
                ✓ Plan saved to your account
              </div>
            ) : (
              <button type="button" onClick={() => setSaved(true)}
                style={{ width: "100%", height: 42, borderRadius: 999, background: "#fff", color: C.greenDeep, border: "none", fontSize: 14, fontWeight: 500, fontFamily: FONT, cursor: "pointer" }}>
                Save my plan
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Under-25 callout */}
      <div style={{ background: C.greenTint, border: `1px solid #CFE1D4`, borderRadius: RADIUS.lg, padding: 22, display: "grid", gridTemplateColumns: "auto 1fr", gap: 20, alignItems: "center" }} className="hm-calc-under25">
        <span style={{ display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: 999, background: C.green, color: "#fff", fontSize: 20 }}>✦</span>
        <div>
          <div style={{ display: "inline-flex", background: C.green, color: "#fff", padding: "3px 10px", borderRadius: 999, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 4 }}>
            Under 25s &amp; key workers
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: C.navy }}>A flexible way onto the ladder</div>
          <div style={{ fontSize: 13, color: C.body, marginTop: 6, lineHeight: 1.55 }}>
            We know a deposit is the hardest part when you're starting out. If you're a young person or a key worker, you can get going with just <strong>1% upfront</strong> and spread the rest of your initial payment over your first 6 months in the home.
          </div>
        </div>
      </div>

      {/* What the initial payment covers */}
      <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: 22 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: C.navy }}>What your initial payment covers</div>
        <div style={{ fontSize: 13, color: C.body, marginTop: 6, lineHeight: 1.55 }}>One transparent fee, so you know exactly what you're getting into from day one.</div>
        <ul style={{ marginTop: 14, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
          {INCLUDED.map((text) => (
            <li key={text} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
              <span style={{ display: "grid", placeItems: "center", width: 24, height: 24, borderRadius: RADIUS.sm, background: C.greenTint, color: C.green, flexShrink: 0, fontSize: 14, fontWeight: 700 }}>✓</span>
              <span style={{ fontSize: 13, color: C.body, lineHeight: 1.5, paddingTop: 3 }}>{text}</span>
            </li>
          ))}
        </ul>
        <div style={{ marginTop: 18, paddingTop: 16, borderTop: `1px solid ${C.lineSoft}`, display: "flex", alignItems: "flex-start", gap: 10 }}>
          <span style={{ display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: RADIUS.sm, background: C.green, color: "#fff", flexShrink: 0, fontSize: 14, fontWeight: 700 }}>✓</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.navy }}>Your solicitor gets a full completion pack at the end of the term</div>
            <div style={{ fontSize: 12.5, color: C.body, marginTop: 4, lineHeight: 1.55 }}>
              Everything needed to complete the purchase with your mortgage provider: planning documents, title deeds, BER cert, a payment statement from Homely evidencing your monthly payments, and a draft Sales Contract.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, format }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: C.body }}>{label}</span>
        <span style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600, color: C.navy }}>{format(value)}</span>
      </div>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ marginTop: 6, width: "100%", accentColor: C.green }} />
    </div>
  );
}

function MiniTile({ label, children }) {
  return (
    <div style={{ background: C.paper, borderRadius: RADIUS.md, padding: "8px 12px" }}>
      <div style={{ fontSize: 11, color: C.muted }}>{label}</div>
      <div style={{ marginTop: 2 }}>{children}</div>
    </div>
  );
}

function seg(active) {
  return {
    height: 42, flex: 1, borderRadius: RADIUS.md, cursor: "pointer", fontFamily: FONT, fontSize: 13, fontWeight: 500,
    border: `1px solid ${active ? C.green : C.greenTint}`,
    background: active ? C.green : C.greenTint, color: active ? "#fff" : C.greenDark,
    transition: "background .15s ease, color .15s ease",
  };
}

function HeroTile({ label, value, sub, valueColor }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: RADIUS.md, padding: 14 }}>
      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)" }}>{label}</div>
      <div style={{ marginTop: 2, fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700, color: valueColor || "#fff", lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</div>
      <div style={{ marginTop: 6, fontSize: 10.5, color: "rgba(255,255,255,0.65)", lineHeight: 1.3 }}>{sub}</div>
    </div>
  );
}

function HeroTileCream({ label, value, sub }) {
  return (
    <div style={{ background: "#fff", color: C.greenDeep, borderRadius: RADIUS.md, padding: 14, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: C.green, letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ marginTop: 4, fontFamily: FONT_DISPLAY, fontSize: 36, fontWeight: 700, color: C.green, lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</div>
      <div style={{ marginTop: 6, fontSize: 10.5, color: C.muted, lineHeight: 1.3 }}>{sub}</div>
    </div>
  );
}

function RowDim({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", background: "rgba(255,255,255,0.05)", borderRadius: RADIUS.md, padding: "6px 10px" }}>
      <span style={{ color: "rgba(255,255,255,0.8)" }}>{label}</span>
      <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700 }}>{value}</span>
    </div>
  );
}

// Live SVG chart of the discount built over the term — ported from the website.
function BuildChart({ series, termYears }) {
  const W = 520, H = 168;
  const padL = 46, padR = 16, padT = 26, padB = 24;
  const last = series[series.length - 1];
  const kEuro = (v) => (v >= 1000 ? `€${(v / 1000).toFixed(v >= 100000 ? 0 : 1)}k` : `€${Math.round(v)}`);
  const niceMax = (v) => {
    if (v <= 0) return 1000;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const f = v / p;
    const n = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
    return n * p;
  };
  const yMax = niceMax(last.total * 1.12);
  const X = (t) => padL + (t / termYears) * (W - padL - padR);
  const Y = (v) => H - padB - (v / yMax) * (H - padT - padB);
  const line = (key) => series.map((s, i) => `${i ? "L" : "M"}${X(s.year).toFixed(1)},${Y(s[key]).toFixed(1)}`).join(" ");
  const area = `M${X(0)},${Y(0)} ` + series.map((s) => `L${X(s.year).toFixed(1)},${Y(s.total).toFixed(1)}`).join(" ") + ` L${X(termYears)},${Y(0)} Z`;
  const yTicks = [0, yMax];
  const brand300 = "#9EC2A8";
  const amber300 = "#F5D27A";

  return (
    <div style={{ marginTop: 12, background: "rgba(255,255,255,0.05)", borderRadius: RADIUS.md, padding: 12 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <div style={{ fontSize: 11.5, fontWeight: 500, color: "rgba(255,255,255,0.85)" }}>Discount built over {termYears} years</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 10, color: "rgba(255,255,255,0.7)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: "#fff" }} /> Total</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><DashSwatch color={brand300} /> Payments</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><DashSwatch color={amber300} /> Value uplift</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ marginTop: 8, width: "100%" }} role="img" aria-label={`Chart showing the discount built over ${termYears} years`}>
        {yTicks.map((v, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <text x={padL - 8} y={Y(v) + 3} textAnchor="end" fill="rgba(255,255,255,0.55)" fontSize="9">{euro(Math.round(v))}</text>
          </g>
        ))}
        <path d={area} fill="rgba(255,255,255,0.08)" />
        <line x1={X(termYears)} x2={X(termYears)} y1={Y(last.total)} y2={Y(0)} stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="2 3" />
        <path d={line("total")} fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d={line("paymentDiscount")} fill="none" stroke={brand300} strokeWidth="1.75" strokeDasharray="2 5" strokeLinecap="round" />
        <path d={line("valueDiscount")} fill="none" stroke={amber300} strokeWidth="1.75" strokeDasharray="2 5" strokeLinecap="round" />
        {series.map((s) => {
          const isLast = s.year === termYears;
          const isNow = s.year === 0;
          return (
            <g key={s.year}>
              <text x={X(s.year)} y={H - 9} textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="9">{isNow ? "Now" : `Yr ${s.year}`}</text>
              {!isNow && (
                <text x={X(s.year)} y={Y(s.total) - 9} textAnchor={isLast ? "end" : "middle"} fill="#ffffff" fontSize={isLast ? "11" : "9.5"} fontWeight={isLast ? "700" : "600"}>{kEuro(s.total)}</text>
              )}
              {isLast ? (
                <circle cx={X(s.year)} cy={Y(s.total)} r="4" fill="#ffffff" stroke={C.green} strokeWidth="2" />
              ) : (
                <circle cx={X(s.year)} cy={Y(s.total)} r="2.5" fill="#ffffff" />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function DashSwatch({ color }) {
  return (
    <svg width="14" height="5" aria-hidden="true">
      <line x1="1" y1="2.5" x2="13" y2="2.5" stroke={color} strokeWidth="1.75" strokeDasharray="2 2.5" strokeLinecap="round" />
    </svg>
  );
}
