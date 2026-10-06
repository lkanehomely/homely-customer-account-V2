"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { netAnnualIncome, priceForMonthly } from "@/lib/calculator";
import { getHomes } from "@/lib/homes";

// Lowest monthly cost for a listing — min across unit rents for a dev, else monthly.
function lowestMonthly(h) {
  const unitRents = (h.types || []).map((u) => u.rent).filter((n) => typeof n === "number");
  if (unitRents.length) return Math.min(...unitRents);
  return h.monthly;
}

// Mirrors homely-website's SalaryBudgetCalculator — "Budget from salary" tab.
// Start from gross salary (single or joint) OR enter take-home directly, then
// see three budget tiers (cautious / balanced / stretch) and what each affords.

const TIERS = [
  { pct: 0.35, label: "Cautious", note: "35% of net income" },
  { pct: 0.4, label: "Balanced", note: "40% of net income", featured: true },
  { pct: 0.45, label: "Stretch", note: "45% of net income" },
];

export function SalaryBudgetCalculator() {
  const [joint, setJoint] = useState(false);
  const [salary1, setSalary1] = useState(55000);
  const [salary2, setSalary2] = useState(40000);
  const [useNet, setUseNet] = useState(false);
  const [netMonthlyManual, setNetMonthlyManual] = useState(3800);

  const netMonthly = useMemo(() => {
    if (useNet) return netMonthlyManual;
    const grosses = joint ? [salary1, salary2] : [salary1];
    return Math.round(netAnnualIncome(grosses) / 12);
  }, [useNet, netMonthlyManual, joint, salary1, salary2]);

  const grossAnnual = joint ? salary1 + salary2 : salary1;

  // Homes we can match against the Balanced (40%) budget. Loaded once.
  const [homes, setHomes] = useState([]);
  useEffect(() => { getHomes().then(setHomes); }, []);
  const balancedBudget = Math.round(netMonthly * 0.4);
  const matches = useMemo(() => {
    const live = homes.filter((h) => h.status !== "sold");
    const withRent = live.map((h) => ({ h, rent: lowestMonthly(h) })).filter((x) => typeof x.rent === "number");
    const inBudget = withRent.filter((x) => x.rent <= balancedBudget).sort((a, b) => a.rent - b.rent).slice(0, 4);
    if (inBudget.length) return { kind: "in", homes: inBudget };
    const nearby = withRent.sort((a, b) => Math.abs(a.rent - balancedBudget) - Math.abs(b.rent - balancedBudget)).slice(0, 3);
    return { kind: "near", homes: nearby };
  }, [homes, balancedBudget]);

  const tiers = useMemo(
    () => TIERS.map((t) => {
      const budget = Math.round(netMonthly * t.pct);
      const price = Math.round(priceForMonthly(budget) / 1000) * 1000;
      const leftover = Math.max(0, netMonthly - budget);
      return { ...t, budget, price, leftover };
    }),
    [netMonthly],
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: 20 }} className="hm-calc-grid">
      {/* Inputs */}
      <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: 22 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: C.navy }}>Your income</div>
        <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>We'll estimate your take-home pay and what it means for your budget.</div>

        {/* Single / Joint */}
        <div style={{ marginTop: 18, display: "inline-flex", background: C.greenTint, borderRadius: 999, padding: 4 }}>
          {[{ k: false, label: "Just me" }, { k: true, label: "Joint" }].map((o) => (
            <button key={String(o.k)} type="button" onClick={() => setJoint(o.k)} aria-pressed={joint === o.k}
              style={{ borderRadius: 999, padding: "6px 16px", fontSize: 13, fontWeight: 500, fontFamily: FONT, cursor: "pointer", border: "none",
                background: joint === o.k ? C.green : "transparent",
                color: joint === o.k ? "#fff" : C.greenDark,
                transition: "background .15s ease, color .15s ease" }}>
              {o.label}
            </button>
          ))}
        </div>

        {!useNet && (
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 14 }}>
            <EuroField label={joint ? "Your gross salary (per year)" : "Gross salary (per year)"} value={salary1} onChange={setSalary1} />
            {joint && <EuroField label="Partner's gross salary (per year)" value={salary2} onChange={setSalary2} />}
          </div>
        )}
        {useNet && (
          <div style={{ marginTop: 18 }}>
            <EuroField label="Your combined take-home pay (per month)" value={netMonthlyManual} onChange={setNetMonthlyManual} />
          </div>
        )}

        <button type="button" onClick={() => setUseNet((v) => !v)}
          style={{ marginTop: 14, background: "none", border: "none", color: C.green, fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: FONT, padding: 0 }}>
          {useNet ? "← Estimate from my salary instead" : "I already know my net pay →"}
        </button>

        <div style={{ marginTop: 18, background: C.paper, borderRadius: RADIUS.md, padding: 14 }}>
          <div style={{ fontSize: 11.5, color: C.muted }}>{useNet ? "Take-home pay" : "Estimated take-home pay"}</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700, color: C.navy, letterSpacing: "-0.02em" }}>
            {euro(netMonthly)}<span style={{ fontSize: 13, fontWeight: 500, color: C.muted }}>/month</span>
          </div>
          {!useNet && (
            <div style={{ fontSize: 10.5, color: C.muted, marginTop: 4, lineHeight: 1.4 }}>
              Indicative, on {euro(grossAnnual)} gross · 2025/26 PAYE, USC &amp; PRSI. Your payslip is the exact figure.
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div style={{ background: C.greenDeep, color: "#fff", borderRadius: RADIUS.lg, padding: 22 }}>
        <div style={{ fontSize: 15, fontWeight: 600 }}>Your Homely budget</div>
        <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>What different shares of your take-home pay could support.</div>

        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }} className="hm-tier-grid">
          {tiers.map((t) => (
            <div key={t.pct} style={{
              borderRadius: RADIUS.md, padding: 14,
              background: t.featured ? "#fff" : "rgba(255,255,255,0.05)",
              color: t.featured ? C.navy : "#fff",
              boxShadow: t.featured ? "0 6px 16px rgba(0,0,0,0.2)" : "none",
              border: t.featured ? `2px solid ${C.greenMid}` : "none",
            }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase",
                color: t.featured ? C.green : "rgba(255,255,255,0.8)" }}>{t.label}</div>
              <div style={{ fontSize: 10.5, marginTop: 2, color: t.featured ? C.muted : "rgba(255,255,255,0.6)" }}>{t.note}</div>
              <div style={{ marginTop: 10, fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, lineHeight: 1,
                color: t.featured ? C.navy : "#fff" }}>
                {euro(t.budget)}<span style={{ fontSize: 11, fontWeight: 500, color: t.featured ? C.muted : "rgba(255,255,255,0.6)" }}>/mo</span>
              </div>
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: t.featured ? `1px solid ${C.lineSoft}` : "1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ fontSize: 10.5, color: t.featured ? C.muted : "rgba(255,255,255,0.7)" }}>Target home up to</div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 700, color: t.featured ? C.green : C.greenMid }}>{euro(t.price)}</div>
                <div style={{ marginTop: 8, fontSize: 10.5, color: t.featured ? C.muted : "rgba(255,255,255,0.7)" }}>Left to live on</div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 700, color: t.featured ? C.navy : "#fff" }}>
                  {euro(t.leftover)}<span style={{ fontSize: 11, fontWeight: 500, color: t.featured ? C.muted : "rgba(255,255,255,0.6)" }}>/mo</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14, background: "rgba(255,255,255,0.05)", borderRadius: RADIUS.md, padding: 12, display: "flex", gap: 8, fontSize: 11.5, color: "rgba(255,255,255,0.8)", lineHeight: 1.5 }}>
          <span style={{ color: C.greenMid, flexShrink: 0 }}>ⓘ</span>
          <span>With rent-to-own, a good chunk of your monthly cost is really <strong style={{ color: "#fff" }}>building value towards owning</strong>, not just rent — so a higher share of income can make sense than a standard mortgage.</span>
        </div>

        <div style={{ marginTop: 10, border: "1px solid rgba(158,194,168,0.3)", background: "rgba(0,0,0,0.2)", borderRadius: RADIUS.md, padding: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>Could you comfortably live on what's left?</div>
          <div style={{ marginTop: 4, fontSize: 11.5, color: "rgba(255,255,255,0.8)", lineHeight: 1.5 }}>
            Only you know your real outgoings — bills, childcare, savings, life. These figures are indicative and not financial advice. Please speak to a qualified financial advisor before committing to anything.
          </div>
        </div>
      </div>

      <style>{`@media (max-width: 560px){ .hm-tier-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>

    {/* Homes within your budget — matched against the Balanced 40% tier */}
    {matches.homes.length > 0 && (
      <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: 22 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 4 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: C.navy }}>
            {matches.kind === "in" ? "Homes within your budget" : "Homes around this budget"}
          </div>
          <Link href="/account/homes" style={{ color: C.green, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>Browse all →</Link>
        </div>
        <div style={{ fontSize: 12.5, color: C.muted, marginBottom: 14 }}>
          {matches.kind === "in"
            ? `Homes with a monthly cost within your ${euro(balancedBudget)}/mo Balanced budget.`
            : `Nothing within your ${euro(balancedBudget)}/mo Balanced budget right now — here are the closest matches.`}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
          {matches.homes.map(({ h, rent }) => (
            <Link key={h.id} href={`/account/calculator?home=${h.id}`}
              style={{ display: "flex", flexDirection: "column", textDecoration: "none", background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.md, padding: 14, color: C.navy, transition: "border-color .15s ease" }}>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600, color: C.navy }}>{h.name}</div>
              <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>{h.town}{h.county ? `, Co. ${h.county}` : ""}</div>
              <div style={{ marginTop: "auto", display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12.5, color: C.body }}>{euro(rent)}/mo</span>
                <span style={{ fontSize: 12, color: C.green, fontWeight: 600 }}>Plan →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    )}
    </div>
  );
}

function EuroField({ label, value, onChange }) {
  return (
    <div>
      <label style={{ fontSize: 13, fontWeight: 500, color: C.body }}>{label}</label>
      <div style={{ marginTop: 6, display: "flex", alignItems: "center", background: "#fff", border: `1px solid ${C.line}`, borderRadius: RADIUS.md, padding: "0 12px" }}>
        <span style={{ fontSize: 13, color: C.muted }}>€</span>
        <input type="text" inputMode="numeric"
          value={value ? value.toLocaleString("en-IE") : ""}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value.replace(/[^\d]/g, "")) || 0))}
          style={{ height: 42, width: "100%", background: "transparent", border: "none", padding: "0 8px", fontSize: 14, color: C.navy, fontFamily: FONT, outline: "none" }} />
      </div>
    </div>
  );
}
