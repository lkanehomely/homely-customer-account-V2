"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RingHouse from "@/components/RingHouse";
import { Confetti, Count, Flame } from "@/components/fx";
import { Card, Button, Pill, H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { TERM_MONTHS, getJourney } from "@/lib/data/journey";
import { STAGES, stageIndex, capabilities, getStage } from "@/lib/lifecycle";
import { getProgress } from "@/lib/data/progress";
import { shouldCelebrate, markCelebrated } from "@/lib/data/celebrations";

export default function JourneyPage() {
  const [j, setJ] = useState(null);
  const [prog, setProg] = useState(null);
  const [stage, setStage] = useState(null);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    (async () => {
      const jj = await getJourney();
      const st = await getStage();
      setJ(jj);
      setStage(st);
      if (capabilities(st).fullJourney) {
        const pp = getProgress();
        setProg(pp);
        const earned = pp.achievements.filter((a) => a.earned);
        const newest = earned[earned.length - 1];
        if (newest && shouldCelebrate(newest.id)) {
          setTimeout(() => setBurst((b) => b + 1), 350);
          markCelebrated(newest.id);
        }
      }
    })();
  }, []);

  if (!j || !stage) return null;
  const caps = capabilities(stage);
  const idx = stageIndex(stage);
  const ownership = caps.journeyMode === "ownership";
  const home = j.home;

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Your homeownership journey</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>My journey</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 18 }}>
        {ownership
          ? "From applying to holding the keys. Every payment is one closer to owning."
          : "Here's where you are on the road from applying to owning — we'll keep it up to date at every step."}
      </Muted>

      {/* Ownership hero (moved in) */}
      {ownership && prog && (
        <>
          {(() => {
            const earned = prog.achievements.filter((a) => a.earned);
            const newest = earned[earned.length - 1];
            return newest ? (
              <div style={{ position: "relative", overflow: "hidden", background: `linear-gradient(120deg, ${C.coralSoft}, #FFF)`, border: `1px solid #F0C3C7`, borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 16 }}>
                <Confetti run={burst} />
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 26 }}>🎉</span>
                  <div>
                    <div style={{ fontWeight: 600, color: C.ink, fontSize: 15 }}>Milestone reached — {newest.label}!</div>
                    <Muted size={13} style={{ color: "#8a6c6e" }}>{newest.note}. The finish line is in sight.</Muted>
                  </div>
                </div>
              </div>
            ) : null;
          })()}

          <Card style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
              <RingHouse n={j.payments} total={TERM_MONTHS} size={168} />
              <div style={{ flex: 1, minWidth: 220 }}>
                <Eyebrow>Your home</Eyebrow>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, color: C.navy, margin: "3px 0" }}>{home.address}</div>
                <Muted size={13} style={{ marginBottom: 14 }}>{home.type} · BER {home.ber}</Muted>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 40, fontWeight: 700, color: C.green, letterSpacing: "-0.02em" }}>
                    <Count value={prog.pctOwned} format={(n) => `${n}%`} />
                  </span>
                  <span style={{ color: C.body, fontSize: 14 }}>yours</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                  <Pill tone="coral">{prog.paymentsToGo} payments to owning</Pill>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12.5, color: C.body }}>
                    <Flame size={15} /> {j.payments}-month streak
                  </span>
                </div>
                <Muted size={12.5} style={{ marginTop: 10 }}>Year {j.yearOfTerm} of {TERM_MONTHS / 12} · option to buy from {j.optionToBuy}</Muted>
              </div>
            </div>
          </Card>
        </>
      )}

      {/* Application-mode intro (pre move-in) */}
      {!ownership && (
        <Card style={{ marginBottom: 16, background: C.greenTint, borderColor: "#CFE1D4" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <Pill tone="ok">You're here</Pill>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 600, color: C.navy }}>{STAGES[idx].label}</span>
          </div>
          <Muted size={13.5}>{STAGES[idx].blurb}</Muted>
        </Card>
      )}

      {/* The stage timeline (shared) — the "where you are" lens */}
      <Card>
        <H size={18} style={{ marginBottom: ownership ? 16 : 6 }}>Your steps to owning</H>
        {!ownership && (
          <Muted size={12.5} style={{ marginBottom: 16 }}>
            The milestones we confirm as you progress. For the day-to-day steps of your chosen path, see <Link href="/account" style={{ color: C.green, fontWeight: 600, textDecoration: "none" }}>What to expect</Link> on your Overview.
          </Muted>
        )}
        <div style={{ position: "relative" }}>
          {STAGES.map((s, i) => {
            const done = i < idx;
            const now = i === idx;
            const last = i === STAGES.length - 1;
            return (
              <div key={s.id} style={{ display: "flex", gap: 14, paddingBottom: last ? 0 : 22, position: "relative" }}>
                {!last && <span style={{ position: "absolute", left: 11, top: 24, bottom: 0, width: 2, background: done ? C.green : C.line }} />}
                <span style={{ width: 24, height: 24, borderRadius: 999, flexShrink: 0, zIndex: 1, display: "grid", placeItems: "center",
                  background: done || now ? C.green : C.surface, border: `2px solid ${done || now ? C.green : C.line}`,
                  animation: now ? "hm-pulse 2s infinite" : "none" }}>
                  {done ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                  ) : now ? (
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: "#fff" }} />
                  ) : (
                    <span style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>{i + 1}</span>
                  )}
                </span>
                <div style={{ opacity: i > idx ? 0.6 : 1, paddingTop: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontFamily: FONT_DISPLAY, fontSize: 15.5, fontWeight: 600, color: now ? C.navy : C.ink }}>{s.label}</span>
                    {now && <Pill tone="coral">You're here</Pill>}
                    {done && <Pill tone="ok">Done</Pill>}
                  </div>
                  <Muted size={13} style={{ marginTop: 3 }}>{s.blurb}</Muted>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Next-step CTA per mode */}
      {!ownership && (
        <div style={{ marginTop: 16, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button href="/account/documents" variant="primary">Upload my documents</Button>
          <Button href="/account/homes" variant="ghost">Browse homes</Button>
        </div>
      )}
    </div>
  );
}
