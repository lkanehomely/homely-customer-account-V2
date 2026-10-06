"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { AffordabilityCalculator } from "@/components/calculator/AffordabilityCalculator";
import { SalaryBudgetCalculator } from "@/components/calculator/SalaryBudgetCalculator";
import { RentVsHomelyCalculator } from "@/components/calculator/RentVsHomelyCalculator";
import { getHome } from "@/lib/homes";

// Mirrors the marketing site's /calculator page: three tabs, same maths lib,
// same visual rhythm. If arrived here from a specific home (?home=<id>),
// seed the Rent-to-own plan with that home's price.

const TABS = [
  { key: "plan",    label: "Rent-to-own plan",  blurb: "Pick a home price and see your full rent-to-own plan.",       icon: IconHome },
  { key: "budget",  label: "Budget from salary", blurb: "Start from your salary and find the budget that fits.",       icon: IconWallet },
  { key: "compare", label: "Renting vs owning",  blurb: "See what renting is really costing you.",                     icon: IconScale  },
];

export default function CalculatorPage() {
  return (
    <Suspense fallback={null}>
      <CalculatorInner />
    </Suspense>
  );
}

function CalculatorInner() {
  const params = useSearchParams();
  const homeId = params.get("home");
  const [tab, setTab] = useState("plan");
  const [home, setHome] = useState(null);
  const [initialPrice, setInitialPrice] = useState(undefined);

  useEffect(() => {
    if (!homeId) { setHome(null); setInitialPrice(undefined); return; }
    getHome(homeId).then((h) => {
      if (!h) return;
      setHome(h);
      // Prefer explicit price; fall back to the min unit rent reversed through
      // the 0.729% monthly rate for devs priced only by rent.
      const unitRents = (h.types || []).map((u) => u.rent).filter((n) => typeof n === "number");
      const minRent = unitRents.length ? Math.min(...unitRents) : h.monthly;
      const seeded = h.price || (minRent ? Math.round((minRent / 0.00729) / 5000) * 5000 : 400000);
      setInitialPrice(seeded);
    });
  }, [homeId]);

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Affordability</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>See your path to owning</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 18 }}>
        Three ways in: start from a home price, from your salary, or from what you're paying in rent today.
      </Muted>

      {home && (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.greenTint, borderRadius: 999, padding: "6px 8px 6px 14px", marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: C.greenDark }}>Planning for <strong>{home.name}</strong></span>
          <Link href="/account/calculator" style={{ display: "grid", placeItems: "center", width: 22, height: 22, borderRadius: 999, background: "#fff", color: C.muted, textDecoration: "none", fontSize: 13 }} aria-label="Clear">×</Link>
        </div>
      )}

      {/* Mode selector — three cards with circular icons */}
      <div role="tablist" aria-label="Calculators" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }} className="hm-tab-grid">
        {TABS.map((t, i) => {
          const active = t.key === tab;
          const Icon = t.icon;
          return (
            <button key={t.key} role="tab" aria-selected={active} onClick={() => setTab(t.key)}
              style={{
                position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14,
                overflow: "hidden", padding: 18, textAlign: "left", cursor: "pointer", fontFamily: FONT,
                borderRadius: RADIUS.lg,
                border: `1px solid ${active ? C.green : C.lineSoft}`,
                background: active ? C.green : C.surface,
                color: active ? "#fff" : C.navy,
                boxShadow: active ? "0 8px 24px rgba(22,58,43,0.18)" : "none",
                transition: "transform .2s ease, box-shadow .2s ease, background .2s ease",
              }}>
              <span aria-hidden style={{
                position: "absolute", right: 12, top: 6, fontFamily: FONT_DISPLAY, fontSize: 44, fontWeight: 700, lineHeight: 1,
                color: active ? "rgba(255,255,255,0.1)" : C.greenTint, pointerEvents: "none",
              }}>{i + 1}</span>
              <span style={{
                display: "grid", placeItems: "center", width: 44, height: 44, borderRadius: 999,
                background: active ? "rgba(255,255,255,0.15)" : C.greenTint,
                color: active ? "#fff" : C.green,
              }}>
                <Icon />
              </span>
              <span>
                <span style={{ display: "block", fontSize: 14.5, fontWeight: 600 }}>{t.label}</span>
                <span style={{ display: "block", fontSize: 12, lineHeight: 1.4, marginTop: 3, color: active ? "rgba(255,255,255,0.85)" : C.muted }}>{t.blurb}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 24 }}>
        {tab === "plan"    && <AffordabilityCalculator initialPrice={initialPrice} />}
        {tab === "budget"  && <SalaryBudgetCalculator />}
        {tab === "compare" && <RentVsHomelyCalculator />}
      </div>

      <Muted size={11} style={{ marginTop: 24 }}>
        These figures are indicative and for illustration only. Take-home pay uses 2025/26 Income Tax, USC and PRSI, and assumes standard credits — your actual net pay depends on your circumstances. Nothing here is a mortgage illustration, financial advice, or an offer.
      </Muted>

      <style>{`
        @media (max-width: 760px){ .hm-calc-grid{ grid-template-columns: 1fr !important; } .hm-tab-grid{ grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}

// Inline icons matching the website's lucide set
const svg = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
function IconHome()   { return (<svg {...svg}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2z"/></svg>); }
function IconWallet() { return (<svg {...svg}><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/></svg>); }
function IconScale()  { return (<svg {...svg}><path d="M12 3v18"/><path d="M8 21h8"/><path d="M3 11l4-8 4 8"/><path d="M13 11l4-8 4 8"/><path d="M3 11a4 4 0 0 0 8 0"/><path d="M13 11a4 4 0 0 0 8 0"/></svg>); }
