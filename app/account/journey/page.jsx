"use client";

import { useEffect, useState } from "react";
import RingHouse from "@/components/RingHouse";
import { Confetti, Count, Flame } from "@/components/fx";
import { Card, Button, Pill, H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { STAGES, TERM_MONTHS, stageIndex, getJourney } from "@/lib/data/journey";
import { getProgress } from "@/lib/data/progress";
import { shouldCelebrate, markCelebrated } from "@/lib/data/celebrations";

export default function JourneyPage() {
  const [j, setJ] = useState(null);
  const [prog, setProg] = useState(null);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    (async () => {
      const jj = await getJourney();
      const pp = getProgress();
      setJ(jj);
      setProg(pp);
      // Celebrate ONLY a newly-earned, not-yet-seen milestone (see
      // lib/data/celebrations.js). On return visits it stays calm.
      const earned = pp.achievements.filter((a) => a.earned);
      const newest = earned[earned.length - 1];
      if (newest && shouldCelebrate(newest.id)) {
        setTimeout(() => setBurst((b) => b + 1), 350);
        markCelebrated(newest.id);
      }
    })();
  }, []);

  if (!j || !prog) return null;
  const home = j.home;
  const idx = stageIndex(j.current);
  const movedIn = idx >= stageIndex("moved-in");
  const pctOwned = prog.pctOwned;
  const earned = prog.achievements.filter((a) => a.earned);
  const newest = earned[earned.length - 1];

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Your homeownership journey</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>My journey</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 18 }}>
        From applying to holding the keys. Every step is one closer to owning.
      </Muted>

      {/* Latest-milestone banner. Confetti only fires for a milestone that was
          just earned and not seen before (celebrations seam). */}
      {newest && (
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
      )}

      {/* Progress hero */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
          <RingHouse n={j.payments} total={TERM_MONTHS} size={168} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <Eyebrow>Your home</Eyebrow>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, color: C.navy, margin: "3px 0" }}>{home.address}</div>
            <Muted size={13} style={{ marginBottom: 14 }}>{home.type} · BER {home.ber}</Muted>

            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 40, fontWeight: 700, color: C.green, letterSpacing: "-0.02em" }}>
                <Count value={pctOwned} format={(n) => `${n}%`} />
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

      {/* Timeline */}
      <Card style={{ marginBottom: 16 }}>
        <H size={18} style={{ marginBottom: 16 }}>Your steps</H>
        <div style={{ position: "relative" }}>
          {STAGES.map((s, i) => {
            const done = i < idx;
            const now = i === idx;
            const last = i === STAGES.length - 1;
            return (
              <div key={s.key} style={{ display: "flex", gap: 14, paddingBottom: last ? 0 : 22, position: "relative" }}>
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

      {/* Next milestone */}
      {prog.next && (
        <div style={{ background: C.coralSoft, border: `1px solid #F3D2D5`, borderRadius: RADIUS.lg, padding: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <Eyebrow>Your next milestone</Eyebrow>
            <H size={19} style={{ margin: "6px 0 4px" }}>{prog.next.label}</H>
            <Muted size={13} style={{ color: "#8a6c6e" }}>{prog.next.note}. Keep your coaching and payments on track to get there.</Muted>
          </div>
          <Button variant="dark" href="/account/messages">Talk to my advisor</Button>
        </div>
      )}
    </div>
  );
}
