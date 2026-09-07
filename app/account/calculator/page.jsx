"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Count } from "@/components/fx";
import { Card, Button, Pill, H, Muted, Eyebrow, euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import {
  computePlan, inputsForHome, DEFAULTS,
  MORTGAGE_MULTIPLES, DEFAULT_INCOME, projectedMortgage, monthlyRentBudget, optionFromRent,
  HOUSEHOLD_TYPES, DEFAULT_HOUSEHOLD, allInMonthly, maxRentForBudget, upfrontPayment,
} from "@/lib/data/affordability";
import { getHomes, getHome } from "@/lib/data/homes";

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

  // Income & mortgage capacity
  const [incomeToday, setIncomeToday] = useState(DEFAULT_INCOME.today);
  const [incomeEnd, setIncomeEnd] = useState(DEFAULT_INCOME.end);
  const [multiple, setMultiple] = useState(DEFAULT_INCOME.multiple);
  const [household, setHousehold] = useState(DEFAULT_HOUSEHOLD);

  // Rent-to-own value calculator
  const [value, setValue] = useState(DEFAULTS.value);
  const [rent, setRent] = useState(DEFAULTS.rent);
  const [termYears, setTermYears] = useState(DEFAULTS.termYears);
  const [growth, setGrowth] = useState(DEFAULTS.growth);
  const [saved, setSaved] = useState(false);
  const [home, setHome] = useState(null);
  const [homes, setHomes] = useState([]);

  useEffect(() => { getHomes().then(setHomes); }, []);

  useEffect(() => {
    if (!homeId) { setHome(null); return; }
    getHome(homeId).then((h) => {
      if (!h) return;
      const inp = inputsForHome(h);
      setHome(h);
      setValue(inp.value); setRent(inp.rent); setTermYears(inp.termYears); setGrowth(inp.growth); setSaved(false);
    });
  }, [homeId]);

  // Derived
  const option = optionFromRent(rent); // 20% of the all-in cost
  const allIn = rent + option; // total monthly cost — affordability is based on this
  const upfront = upfrontPayment(value); // 2.5% of the property value
  const monthlyBudget = useMemo(() => monthlyRentBudget(incomeToday, household), [incomeToday, household]);
  const mortgage = projectedMortgage(incomeEnd, multiple);
  const mortgageToday = projectedMortgage(incomeToday, multiple);
  const overBudget = allIn > monthlyBudget;
  const plan = useMemo(() => computePlan({ value, rent, option, termYears, growth }), [value, rent, option, termYears, growth]);

  const inBudgetHomes = useMemo(
    () => homes.filter((h) => h.status !== "sold" && allInMonthly(h.monthly) <= monthlyBudget).sort((a, b) => a.monthly - b.monthly).slice(0, 4),
    [homes, monthlyBudget]
  );
  const nearbyHomes = useMemo(
    () => homes.filter((h) => h.status !== "sold" && h.id !== homeId && Math.abs(h.price - value) <= value * 0.2).slice(0, 3),
    [homes, value, homeId]
  );

  const pct = Math.min(100, plan.pctOfValue);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Affordability</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>See your path to owning</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 18 }}>
        Start with your income to see what you could borrow and afford — then model the home you want.
      </Muted>

      {/* ── Section 1: Income & mortgage capacity ── */}
      <Card style={{ marginBottom: 18 }} pad={20}>
        <Eyebrow>Your income &amp; budget</Eyebrow>
        <div style={{ height: 14 }} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }} className="hm-calc-grid">
          <div>
            <Slider label="Combined household income today" value={incomeToday} min={30000} max={200000} step={1000} onChange={setIncomeToday} format={euro} />
            <Slider label="Expected income by end of programme" value={incomeEnd} min={30000} max={200000} step={1000} onChange={setIncomeEnd} format={euro} />

            <div style={{ marginTop: 12, marginBottom: 6, fontSize: 13, fontWeight: 600, color: C.body }}>Your household</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {HOUSEHOLD_TYPES.map((h) => (
                <button key={h.id} type="button" onClick={() => setHousehold(h.id)}
                  style={{ flex: "1 1 auto", padding: "8px 10px", borderRadius: RADIUS.md, cursor: "pointer", fontFamily: FONT, fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
                    border: `1px solid ${household === h.id ? C.green : C.line}`, background: household === h.id ? C.green : "#fff", color: household === h.id ? "#fff" : C.body }}>
                  {h.label}
                </button>
              ))}
            </div>
            <Muted size={11} style={{ marginTop: 6 }}>Used to work out your take-home pay (2025 tax, USC &amp; PRSI).</Muted>

            <div style={{ marginTop: 14, marginBottom: 6, fontSize: 13, fontWeight: 600, color: C.body }}>Mortgage multiple</div>
            <div style={{ display: "flex", gap: 8 }}>
              {MORTGAGE_MULTIPLES.map((m) => (
                <button key={m} type="button" onClick={() => setMultiple(m)}
                  style={{ flex: 1, padding: "9px 0", borderRadius: RADIUS.md, cursor: "pointer", fontFamily: FONT, fontSize: 13, fontWeight: 600,
                    border: `1px solid ${multiple === m ? C.green : C.line}`, background: multiple === m ? C.green : "#fff", color: multiple === m ? "#fff" : C.body }}>
                  {m}×
                </button>
              ))}
            </div>
            <Muted size={11.5} style={{ marginTop: 8 }}>The Central Bank limit is generally 4× gross income for first-time buyers.</Muted>
          </div>

          {/* Results */}
          <div style={{ background: C.greenTint, border: `1px solid #CFE1D4`, borderRadius: RADIUS.md, padding: 18, display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div style={{ fontSize: 12.5, color: C.body }}>Projected mortgage at end of programme</div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 700, color: C.green, letterSpacing: "-0.02em" }}>
                <Count value={Math.round(mortgage)} format={euro} />
              </div>
              <Muted size={11.5} style={{ marginTop: 2 }}>{multiple}× your expected income · today that's ≈ {euro(mortgageToday)}</Muted>
            </div>
            <div style={{ borderTop: `1px solid #CFE1D4`, paddingTop: 14 }}>
              <div style={{ fontSize: 12.5, color: C.body }}>Your monthly budget</div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 700, color: C.navy, letterSpacing: "-0.02em" }}>
                up to {euro(monthlyBudget)}<span style={{ fontSize: 14, fontWeight: 500, color: C.muted }}>/mo</span>
              </div>
              <Muted size={11.5} style={{ marginTop: 2 }}>Up to 40% of your take-home pay — the most you'd pay each month, all in (rent + option).</Muted>
            </div>
          </div>
        </div>
      </Card>

      {home && (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.greenTint, borderRadius: RADIUS.pill, padding: "6px 8px 6px 14px", marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: C.greenDark }}>Planning for <strong>{home.name}</strong></span>
          <Link href="/account/calculator" style={{ display: "grid", placeItems: "center", width: 22, height: 22, borderRadius: 999, background: "#fff", color: C.muted, textDecoration: "none", fontSize: 13 }} aria-label="Clear">×</Link>
        </div>
      )}

      {/* ── Section 2: What you'd build ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="hm-calc-grid">
        <Card>
          <Eyebrow style={{ color: C.muted }}>Model your home</Eyebrow>
          <div style={{ height: 12 }} />
          <Slider label="Home value today" value={value} min={150000} max={750000} step={5000} onChange={setValue} format={euro} />

          {/* Monthly rent */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.body }}>Monthly rent</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: C.navy, fontFamily: FONT_DISPLAY }}>{euro(rent)}/mo</span>
            </div>
            <input type="range" aria-label="Monthly rent" min={800} max={4000} step={50} value={rent} onChange={(e) => setRent(parseFloat(e.target.value))} style={{ width: "100%", accentColor: C.green }} />
          </div>

          {/* Costs block */}
          <div style={{ border: `1px solid ${C.line}`, borderRadius: RADIUS.md, overflow: "hidden", marginBottom: 4 }}>
            <CostRow label="Indicative monthly option payment" value={`${euro(option)}/mo`} />
            <CostRow
              label="All-in monthly cost"
              value={`${euro(allIn)}/mo`}
              emphasis
              badge={overBudget ? { text: `Over your ${euro(monthlyBudget)}/mo budget`, tone: "danger" } : { text: `Within your ${euro(monthlyBudget)}/mo budget`, tone: "ok" }}
              action={overBudget ? { text: "Fit to budget", onClick: () => setRent(Math.max(800, Math.floor(maxRentForBudget(monthlyBudget) / 50) * 50)) } : null}
            />
            <CostRow label="Upfront payment" hint="2.5% of the property value" value={euro(upfront)} last />
          </div>

          <div style={{ marginTop: 14, marginBottom: 6, fontSize: 13, fontWeight: 600, color: C.body }}>Term length</div>
          <div style={{ display: "flex", gap: 8 }}>
            {[3, 4, 5].map((t) => (
              <button key={t} type="button" onClick={() => setTermYears(t)}
                style={{ flex: 1, padding: "9px 0", borderRadius: RADIUS.md, cursor: "pointer", fontFamily: FONT, fontSize: 13, fontWeight: 600,
                  border: `1px solid ${termYears === t ? C.green : C.line}`, background: termYears === t ? C.green : "#fff", color: termYears === t ? "#fff" : C.body }}>
                {t} years
              </button>
            ))}
          </div>
          <div style={{ marginTop: 16 }}>
            <Slider label="Expected annual growth" value={growth} min={0} max={6} step={0.5} onChange={setGrowth} format={(v) => v + "%"} />
          </div>
        </Card>

        {/* Results */}
        <Card style={{ background: C.greenTint, borderColor: "#CFE1D4" }}>
          <Eyebrow style={{ color: C.greenDark }}>What you'd build</Eyebrow>
          <Muted size={11.5} style={{ margin: "6px 0 14px" }}>Indicative only — your real plan is confirmed on application.</Muted>
          <div style={{ marginBottom: 6 }}>
            <div style={{ fontSize: 12.5, color: C.body }}>You could build towards owning</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 38, fontWeight: 700, color: C.green, lineHeight: 1.05, letterSpacing: "-0.02em" }}>
              <Count value={Math.round(plan.valueBuilt)} format={euro} />
            </div>
          </div>
          <div style={{ height: 8, background: "#fff", borderRadius: 999, overflow: "hidden", border: `1px solid #CFE1D4`, margin: "6px 0 6px" }}>
            <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${C.green}, ${C.greenMid})`, transition: "width .5s ease" }} />
          </div>
          <Muted size={12} style={{ marginBottom: 16 }}>
            ≈ <strong style={{ color: C.greenDark }}>{plan.pctOfValue.toFixed(1)}%</strong> of the home's value over {plan.termYears} years — money that becomes your mortgage deposit.
          </Muted>
          <Row label="Monthly outlay" value={euro(plan.monthlyOutlay)} />
          <Row label="Projected home value" value={euro(plan.projectedValue)} />
          <Row label="Discount on payments" value={euro(plan.discountOnPayments)} />
          <Row label="Share of appreciation" value={euro(plan.shareOfAppreciation)} last />
          <div style={{ marginTop: 16 }}>
            {saved ? <Pill tone="ok">✓ Plan saved to your account</Pill> : <Button variant="primary" full onClick={() => setSaved(true)}>Save my plan</Button>}
          </div>
        </Card>
      </div>

      {/* ── Homes within budget ── */}
      <div style={{ marginTop: 22 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 4 }}>
          <H size={18}>{inBudgetHomes.length ? "Homes within your budget" : "Homes around this budget"}</H>
          <Link href="/account/homes" style={{ color: C.green, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>Browse all →</Link>
        </div>
        <Muted size={12.5} style={{ marginBottom: 12 }}>
          {inBudgetHomes.length
            ? `Homes with an all-in monthly cost within your ${euro(monthlyBudget)}/mo budget.`
            : `Nothing within your ${euro(monthlyBudget)}/mo all-in budget right now — here are homes near this value.`}
        </Muted>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
          {(inBudgetHomes.length ? inBudgetHomes : nearbyHomes).map((h) => (
            <Link key={h.id} href={`/account/calculator?home=${h.id}`} style={{ textDecoration: "none" }}>
              <Card pad={14} style={{ height: "100%" }}>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600, color: C.navy }}>{h.name}</div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>{h.town}</div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12.5, color: C.body }}>{euro(allInMonthly(h.monthly))}/mo all-in</span>
                  <span style={{ fontSize: 12, color: C.green, fontWeight: 600 }}>Plan →</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <Muted size={11} style={{ marginTop: 18 }}>
        These figures are indicative and for illustration only. Take-home pay uses 2025 Income Tax, USC and PRSI, and assumes standard credits and an even split of income between two earners where applicable — your actual net pay depends on your circumstances. Nothing here is a mortgage illustration, financial advice, or an offer.
      </Muted>

      <style>{`@media (max-width: 760px){ .hm-calc-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, format }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.body, flex: 1, minWidth: 0 }}>{label}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: C.navy, fontFamily: FONT_DISPLAY, whiteSpace: "nowrap", flexShrink: 0 }}>{format(value)}</span>
      </div>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ width: "100%", accentColor: C.green }} />
    </div>
  );
}

function Row({ label, value, last }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: last ? "none" : `1px solid #CFE1D4` }}>
      <span style={{ fontSize: 13, color: C.body }}>{label}</span>
      <span style={{ fontSize: 13.5, fontWeight: 600, color: C.navy }}>{value}</span>
    </div>
  );
}

function CostRow({ label, value, hint, emphasis, badge, action, last }) {
  return (
    <div style={{ padding: "10px 12px", background: emphasis ? C.greenTint : C.surface, borderBottom: last ? "none" : `1px solid ${C.line}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: emphasis ? 13.5 : 12.5, fontWeight: emphasis ? 600 : 400, color: emphasis ? C.ink : C.body }}>
          {label}
          {hint && <span style={{ color: C.muted, fontWeight: 400 }}> · {hint}</span>}
        </span>
        <span style={{ fontSize: emphasis ? 16 : 13.5, fontWeight: 700, color: emphasis ? C.green : C.navy, fontFamily: FONT_DISPLAY, whiteSpace: "nowrap" }}>{value}</span>
      </div>
      {(badge || action) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
          {badge ? <Pill tone={badge.tone}>{badge.text}</Pill> : <span />}
          {action && (
            <button type="button" onClick={action.onClick} style={{ background: "none", border: "none", color: C.green, fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: FONT }}>{action.text}</button>
          )}
        </div>
      )}
    </div>
  );
}
