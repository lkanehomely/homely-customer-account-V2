"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Count } from "@/components/fx";
import { Card, Button, Pill, H, Muted, Eyebrow, euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { computePlan, inputsForHome, DEFAULTS } from "@/lib/data/affordability";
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

  const [value, setValue] = useState(DEFAULTS.value);
  const [rent, setRent] = useState(DEFAULTS.rent);
  const [option, setOption] = useState(DEFAULTS.option);
  const [termYears, setTermYears] = useState(DEFAULTS.termYears);
  const [growth, setGrowth] = useState(DEFAULTS.growth);
  const [saved, setSaved] = useState(false);
  const [home, setHome] = useState(null);
  const [homes, setHomes] = useState([]);

  useEffect(() => { getHomes().then(setHomes); }, []);

  // Prefill from a home when arriving via ?home=...
  useEffect(() => {
    if (!homeId) { setHome(null); return; }
    getHome(homeId).then((h) => {
      if (!h) return;
      const inp = inputsForHome(h);
      setHome(h);
      setValue(inp.value); setRent(inp.rent); setOption(inp.option);
      setTermYears(inp.termYears); setGrowth(inp.growth); setSaved(false);
    });
  }, [homeId]);

  const plan = useMemo(() => computePlan({ value, rent, option, termYears, growth }), [value, rent, option, termYears, growth]);

  // Homes you could afford — within ±20% of the current value, not sold.
  const nearby = useMemo(
    () => homes.filter((h) => h.status !== "sold" && h.id !== homeId && Math.abs(h.price - value) <= value * 0.2).slice(0, 3),
    [homes, value, homeId]
  );

  const pct = Math.min(100, plan.pctOfValue);

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Affordability</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>See your path to owning</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 16 }}>
        Every euro you pay builds real value towards owning. Adjust the numbers and watch it grow.
      </Muted>

      {home && (
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.greenTint, borderRadius: RADIUS.pill, padding: "6px 8px 6px 14px", marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: C.greenDark }}>Planning for <strong>{home.name}</strong></span>
          <Link href="/account/calculator" style={{ display: "grid", placeItems: "center", width: 22, height: 22, borderRadius: 999, background: "#fff", color: C.muted, textDecoration: "none", fontSize: 13 }} aria-label="Clear">×</Link>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }} className="hm-calc-grid">
        {/* Inputs */}
        <Card>
          <Eyebrow style={{ color: C.muted }}>Your numbers</Eyebrow>
          <div style={{ height: 12 }} />
          <Slider label="Home value today" value={value} min={150000} max={750000} step={5000} onChange={setValue} format={euro} />
          <Slider label="Estimated monthly rent" value={rent} min={800} max={4000} step={50} onChange={setRent} format={(v) => euro(v) + "/mo"} />
          <Slider label="Estimated monthly option payment" value={option} min={100} max={1200} step={10} onChange={setOption} format={(v) => euro(v) + "/mo"} />

          <div style={{ marginTop: 16, marginBottom: 6, fontSize: 13, fontWeight: 600, color: C.body }}>Term length</div>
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
          {/* value-built as % of the home */}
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

      {/* Homes around this budget */}
      {nearby.length > 0 && (
        <div style={{ marginTop: 22 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
            <H size={18}>Homes around this budget</H>
            <Link href="/account/homes" style={{ color: C.green, fontSize: 13, fontWeight: 600, textDecoration: "none" }}>Browse all →</Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            {nearby.map((h) => (
              <Link key={h.id} href={`/account/calculator?home=${h.id}`} style={{ textDecoration: "none" }}>
                <Card pad={14} style={{ height: "100%" }}>
                  <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600, color: C.navy }}>{h.name}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>{h.town}</div>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13, color: C.body }}>{euro(h.price)}</span>
                    <span style={{ fontSize: 12, color: C.green, fontWeight: 600 }}>Plan this →</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <Muted size={11} style={{ marginTop: 18 }}>
        These figures are indicative and for illustration only. They are not a mortgage illustration, financial advice, or an offer. Your actual terms depend on the property, market rent, and your application.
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
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ width: "100%", accentColor: C.green }} />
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
