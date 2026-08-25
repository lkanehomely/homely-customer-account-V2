"use client";

import { useEffect, useState } from "react";
import RingHouse from "@/components/RingHouse";
import { Card, Button, Pill, H, Muted } from "@/components/ui/kit";
import { C, FONT_DISPLAY } from "@/lib/theme";
import { STAGES, TERM_MONTHS, stageIndex, getJourney } from "@/lib/data/journey";
import { getHome } from "@/lib/data/homes";

export default function JourneyPage() {
  const [j, setJ] = useState(null);
  const [home, setHome] = useState(null);

  useEffect(() => {
    (async () => {
      const journey = await getJourney();
      setJ(journey);
      if (journey.homeId) setHome(await getHome(journey.homeId));
    })();
  }, []);

  if (!j) return null;
  const idx = stageIndex(j.current);
  const movedIn = idx >= stageIndex("moved-in");
  const pctOwned = Math.round(((movedIn ? j.payments : 0) / TERM_MONTHS) * 100);

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <H size={24}>Your journey to owning</H>
      <Muted size={14} style={{ marginTop: 4, marginBottom: 20 }}>
        From applying to holding the keys. We'll keep this up to date at every step.
      </Muted>

      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
          <RingHouse n={movedIn ? j.payments : 0} total={TERM_MONTHS} size={168} />
          <div style={{ flex: 1, minWidth: 200 }}>
            {home && (
              <>
                <div style={{ fontSize: 12, color: C.muted }}>Your home</div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: C.navy }}>{home.name}</div>
                <Muted size={13} style={{ marginBottom: 12 }}>{home.town}</Muted>
              </>
            )}
            {movedIn ? (
              <>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 700, color: C.green }}>{pctOwned}%</span>
                  <span style={{ color: C.muted, fontSize: 13 }}>of the way to owning</span>
                </div>
                <Muted size={13} style={{ marginTop: 4 }}>Payment {j.payments} of {TERM_MONTHS}. Every payment builds value towards your mortgage deposit.</Muted>
              </>
            ) : (
              <>
                <Pill tone="info">Step {idx + 1} of {STAGES.length}</Pill>
                <Muted size={13.5} style={{ marginTop: 10 }}>
                  Once you're approved and moved in, this ring fills with every rent-to-own payment — until the home is yours.
                </Muted>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Timeline */}
      <Card>
        <div style={{ position: "relative" }}>
          {STAGES.map((s, i) => {
            const done = i < idx;
            const now = i === idx;
            const last = i === STAGES.length - 1;
            return (
              <div key={s.key} style={{ display: "flex", gap: 14, paddingBottom: last ? 0 : 22, position: "relative" }}>
                {!last && (
                  <span style={{ position: "absolute", left: 11, top: 24, bottom: 0, width: 2, background: done ? C.green : C.line }} />
                )}
                <span
                  style={{
                    width: 24, height: 24, borderRadius: 999, flexShrink: 0, zIndex: 1,
                    display: "grid", placeItems: "center",
                    background: done || now ? C.green : C.surface,
                    border: `2px solid ${done || now ? C.green : C.line}`,
                  }}
                >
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
                    {now && <Pill tone="info">You're here</Pill>}
                    {done && <Pill tone="ok">Done</Pill>}
                  </div>
                  <Muted size={13} style={{ marginTop: 3 }}>{s.blurb}</Muted>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {idx < stageIndex("approved") && (
        <div style={{ marginTop: 16 }}>
          <Button href="/account/documents" variant="primary">Continue your application</Button>
        </div>
      )}
    </div>
  );
}
