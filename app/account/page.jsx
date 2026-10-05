"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RingHouse from "@/components/RingHouse";
import Achievements from "@/components/Achievements";
import PreMoveInOverview from "@/components/PreMoveInOverview";
import ContactTeam from "@/components/ContactTeam";
import { Card, Button, Pill, H, Muted, Eyebrow, Figure, Stat, SectionTitle, euro } from "@/components/ui/kit";
import { C, FONT_SERIF, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";
import { getJourney, TERM_MONTHS } from "@/lib/data/journey";
import { getFinancials } from "@/lib/data/payments";
import { getProgress } from "@/lib/data/progress";
import { getStage, capabilities } from "@/lib/lifecycle";

// A hopeful, second-person line about how far along you are.
function hopeLine(pct) {
  if (pct >= 100) return "The home is yours — welcome home.";
  if (pct >= 75) return "You're on the home straight.";
  if (pct >= 50) return "You're over halfway home.";
  if (pct >= 25) return "You're well on your way.";
  return "Your journey to owning has begun.";
}

export default function OverviewPage() {
  const [j, setJ] = useState(null);
  const [stage, setStage] = useState(null);
  const [fin, setFin] = useState(null);
  const [prog, setProg] = useState(null);

  useEffect(() => {
    (async () => {
      const jj = await getJourney();
      const st = await getStage();
      setJ(jj);
      setStage(st);
      if (capabilities(st).fullJourney) {
        setFin(await getFinancials());
        setProg(getProgress());
      }
    })();
  }, []);

  if (!j || !stage) return null;

  // Pre-move-in customers get the onboarding / application overview.
  if (!capabilities(stage).fullJourney) {
    return <PreMoveInOverview journey={j} stage={stage} />;
  }

  if (!fin || !prog) return null;
  const { summary, activity, nextStep, mortgageReady } = fin;
  const mrDone = mortgageReady.filter((m) => m.state === "done").length;
  const fmt = (iso) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div style={{ maxWidth: 1140, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <div style={{ marginBottom: 18 }}>
        <Eyebrow>Your homeownership journey</Eyebrow>
        <H size={30} as="h1" style={{ marginTop: 4 }}>Overview</H>
      </div>

      {/* Hero */}
      <div style={{ background: `linear-gradient(135deg, ${C.greenDeep} 0%, ${C.green} 120%)`, borderRadius: RADIUS.xl, boxShadow: SHADOW.hero, padding: 24, marginBottom: 18, position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
          {/* Home image */}
          <div style={{ width: 150, height: 128, borderRadius: RADIUS.md, background: `linear-gradient(160deg, ${j.home.tone}, #6FBFA0)`, flexShrink: 0, display: "grid", placeItems: "center", overflow: "hidden" }}>
            <svg viewBox="0 0 120 100" width="120" height="100" aria-hidden>
              <polyline points="30,52 60,28 90,52" fill="none" stroke="#14362A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M38 52 L38 80 L82 80 L82 52" fill="#14362A" opacity="0.14" stroke="#14362A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="54" y="64" width="12" height="16" rx="1" fill="#14362A"/>
            </svg>
          </div>

          {/* Details */}
          <div style={{ flex: 1, minWidth: 240 }}>
            <Eyebrow style={{ color: C.logoPink }}>Your home</Eyebrow>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 25, fontWeight: 600, color: "#F5F1E6", margin: "4px 0 4px", letterSpacing: "-0.015em" }}>{j.home.address}</div>
            <div style={{ color: C.sage, fontSize: 13.5, marginBottom: 16 }}>{j.home.type} · BER {j.home.ber} · {j.home.tenancy}</div>

            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <RingHouse n={j.payments} total={TERM_MONTHS} palette="coral" size={72} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 26, color: C.logoPink, fontWeight: 700, letterSpacing: "-0.02em" }}>{summary.pctOwned}%</span>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 18, color: "#F5F1E6", fontWeight: 500 }}>yours · {hopeLine(summary.pctOwned)}</span>
                </div>
                <div style={{ color: C.sage, fontSize: 12.5, marginBottom: 8 }}>
                  Year {j.yearOfTerm} of {TERM_MONTHS / 12} · <strong style={{ color: C.logoPink }}>{prog.paymentsToGo} payments to go</strong> · option to buy from {j.optionToBuy}
                </div>
                {/* progress bar with milestone ticks */}
                <div style={{ position: "relative", height: 9, background: "rgba(255,255,255,0.16)", borderRadius: 999, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${summary.pctOwned}%`, background: `linear-gradient(90deg, ${C.coral}, ${C.logoPink})`, transition: "width .8s ease" }} />
                  {prog.milestones.slice(0, 3).map((m) => (
                    <span key={m} style={{ position: "absolute", top: 0, bottom: 0, left: `${m}%`, width: 2, background: "rgba(22,58,43,0.35)" }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Button href="/account/journey" variant="cream">Track my journey</Button>
        </div>
      </div>

      {/* Milestones / achievements */}
      <Card pad={20} style={{ marginBottom: 18 }}>
        <SectionTitle action="See my journey →" href="/account/journey">Your milestones</SectionTitle>
        <Achievements achievements={prog.achievements} earnedCount={prog.earnedCount} total={prog.total} nextId={prog.next?.id} />
      </Card>

      {/* Stat tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 18 }}>
        <Stat label="Monthly payment" value={euro(summary.monthlyPayment)} sub={`All in · next due ${fmt(summary.nextDue)}`} />
        <Stat label="Option payments to date" value={euro(summary.optionToDate)} info="Payments that count towards buying your home" />
        <Stat label="Discounts built" value={euro(summary.discountsBuilt)} sub={summary.discountsNote} />
        <Stat label="Estimated value" value={euro(summary.estimatedValue)} sub={`+${summary.valueGrowthPct}% since you moved in`} />
      </div>

      {/* Activity + side column */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, marginBottom: 18 }} className="hm-two-col">
        {/* Recent activity */}
        <Card pad={20}>
          <SectionTitle action="All payments →" href="/account/payments">Recent activity</SectionTitle>
          <div>
            {activity.slice(0, 6).map((a, i, arr) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.lineSoft}` : "none" }}>
                <span style={{ width: 78, flexShrink: 0, fontSize: 12, color: C.muted }}>{fmt(a.date)}</span>
                <span style={{ flex: 1, fontSize: 13.5, color: C.ink }}>{a.label}</span>
                <span style={{ fontSize: 13, color: C.body, width: 56, textAlign: "right" }}>{a.amount ? euro(a.amount) : "—"}</span>
                <Pill tone={a.tone}>{a.status}</Pill>
              </div>
            ))}
          </div>
        </Card>

        {/* Side column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Next step */}
          <div style={{ background: C.coralSoft, border: `1px solid #F3D2D5`, borderRadius: RADIUS.lg, padding: 20 }}>
            <Eyebrow>Next step</Eyebrow>
            <H size={19} style={{ margin: "6px 0 6px" }}>{nextStep.label}</H>
            <Muted size={13} style={{ color: "#8a6c6e", marginBottom: 14 }}>{nextStep.body}</Muted>
            <Button variant="dark" size="sm">{nextStep.cta}</Button>
          </div>

          {/* Mortgage-ready */}
          <Card pad={20}>
            <H size={18} style={{ marginBottom: 4 }}>Getting mortgage-ready</H>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{ flex: 1, height: 6, background: C.neutralPill, borderRadius: 999, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(mrDone / mortgageReady.length) * 100}%`, background: C.green, transition: "width .6s ease" }} />
              </div>
              <span style={{ fontSize: 12, color: C.muted, whiteSpace: "nowrap" }}>{mrDone} of {mortgageReady.length} done</span>
            </div>
            {mortgageReady.map((m, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 11, padding: "8px 0" }}>
                <StepDot state={m.state} n={i + 1} />
                <span style={{ fontSize: 13.5, color: m.state === "todo" ? C.muted : C.ink }}>{m.label}</span>
              </div>
            ))}
          </Card>

          <ContactTeam variant="compact" />
        </div>
      </div>

      {/* Quick links to the rest */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
        <QuickCard href="/account/documents" title="Documents" label="Your uploads & status" />
        <QuickCard href="/account/homes" title="Available homes" label="Browse & book viewings" />
        <QuickCard href="/account/saved" title="My Saved Homes" label="Saved & viewed" />
        <QuickCard href="/account/calculator" title="Affordability" label="See your plan" />
      </div>

      <style>{`@media (max-width: 820px){ .hm-two-col{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function StepDot({ state, n }) {
  if (state === "done") {
    return (
      <span style={{ width: 24, height: 24, borderRadius: 999, background: C.green, display: "grid", placeItems: "center", flexShrink: 0 }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
      </span>
    );
  }
  return (
    <span style={{ width: 24, height: 24, borderRadius: 999, background: state === "progress" ? C.greenTint : C.neutralPill, color: state === "progress" ? C.green : C.muted, display: "grid", placeItems: "center", fontSize: 11.5, fontWeight: 600, flexShrink: 0 }}>{n}</span>
  );
}

function QuickCard({ href, title, label }) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <Card style={{ height: "100%" }} pad={16}>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 16, fontWeight: 500, color: C.navy, marginBottom: 3 }}>{title}</div>
        <div style={{ fontSize: 12.5, color: C.green, fontWeight: 500 }}>{label} →</div>
      </Card>
    </Link>
  );
}
