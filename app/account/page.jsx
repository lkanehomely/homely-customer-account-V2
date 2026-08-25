"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RingHouse from "@/components/RingHouse";
import { Card, Button, Pill, H, Muted, SectionTitle } from "@/components/ui/kit";
import { C, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { STAGES, TERM_MONTHS, stageIndex, getJourney } from "@/lib/data/journey";
import { getDocStatus, TOTAL_ITEMS } from "@/lib/data/documents";
import { getHomes } from "@/lib/data/homes";
import { getSavedIds, getViewed } from "@/lib/data/savedHomes";
import { getUpdates } from "@/lib/data/blog";

export default function OverviewPage() {
  const [j, setJ] = useState(null);
  const [docs, setDocs] = useState(null);
  const [counts, setCounts] = useState({ homes: 0, saved: 0, viewings: 0, updates: 0 });

  useEffect(() => {
    (async () => {
      const journey = await getJourney();
      const status = await getDocStatus();
      const homes = await getHomes();
      const updates = await getUpdates();
      const viewed = getViewed();
      setJ(journey);
      setDocs(status);
      setCounts({
        homes: homes.filter((h) => h.status === "available").length,
        saved: getSavedIds().length,
        viewings: Object.values(viewed).filter((v) => v.viewingBooked).length,
        updates: updates.length,
      });
    })();
  }, []);

  if (!j || !docs) return null;

  const idx = stageIndex(j.current);
  const stage = STAGES[idx];
  const movedIn = idx >= stageIndex("moved-in");
  const outstanding = Object.entries(docs).filter(([, s]) => s === "needed" || s === "rejected").length;
  const accepted = Object.values(docs).filter((s) => s === "accepted").length;
  const pct = Math.round(((idx + 1) / STAGES.length) * 100);

  return (
    <div style={{ maxWidth: 780, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <div style={{ marginBottom: 20 }}>
        <H size={26}>Hi {j.name} 👋</H>
        <Muted size={14.5} style={{ marginTop: 4 }}>
          You're at <strong style={{ color: C.green }}>{stage.label}</strong> — {stage.blurb}
        </Muted>
      </div>

      {/* Journey hero */}
      <Card pad={0} style={{ overflow: "hidden", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 20, padding: 20, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flexShrink: 0 }}>
            <RingHouse n={movedIn ? j.payments : 0} total={TERM_MONTHS} size={150} />
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <SectionTitle action="View my journey →" onAction={() => (window.location.href = "/account/journey")}>
              Your journey to owning
            </SectionTitle>
            {/* mini stepper */}
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {STAGES.map((s, i) => {
                const done = i < idx;
                const now = i === idx;
                return (
                  <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 10, opacity: i > idx ? 0.45 : 1 }}>
                    <span
                      style={{
                        width: 16, height: 16, borderRadius: 999, flexShrink: 0,
                        display: "grid", placeItems: "center",
                        background: done ? C.green : now ? C.green : "transparent",
                        border: `2px solid ${done || now ? C.green : C.line}`,
                      }}
                    >
                      {done && (
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                      )}
                      {now && <span style={{ width: 6, height: 6, borderRadius: 999, background: "#fff" }} />}
                    </span>
                    <span style={{ fontSize: 13.5, color: now ? C.navy : C.body, fontWeight: now ? 600 : 500 }}>
                      {s.label}
                    </span>
                    {now && <Pill tone="info">You're here</Pill>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div style={{ height: 6, background: C.line }}>
          <div style={{ height: "100%", width: `${pct}%`, background: C.green, transition: "width .5s ease" }} />
        </div>
      </Card>

      {/* Next step */}
      <Card style={{ marginBottom: 16, borderColor: outstanding ? C.green : C.line, background: outstanding ? C.greenTint : C.surface }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.green, marginBottom: 6 }}>
              Your next step
            </div>
            {outstanding > 0 ? (
              <>
                <H size={17}>{outstanding} document{outstanding > 1 ? "s" : ""} still needed</H>
                <Muted style={{ marginTop: 4 }}>
                  {accepted} of {TOTAL_ITEMS} accepted so far. Uploading the rest keeps your application moving.
                </Muted>
              </>
            ) : (
              <>
                <H size={17}>You're all caught up</H>
                <Muted style={{ marginTop: 4 }}>Every document is in. We'll be in touch with the next step.</Muted>
              </>
            )}
          </div>
          <Button href="/account/documents" variant="primary">
            {outstanding > 0 ? "Upload documents" : "View documents"}
          </Button>
        </div>
      </Card>

      {/* Quick links */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
        <QuickCard href="/account/homes" title="Available homes" value={`${counts.homes} available now`} label="Browse & book viewings" />
        <QuickCard href="/account/saved" title="My homes" value={`${counts.saved} saved · ${counts.viewings} viewing${counts.viewings === 1 ? "" : "s"}`} label="Saved & viewed homes" />
        <QuickCard href="/account/calculator" title="Affordability" value="See your plan" label="What you could build" />
        <QuickCard href="/account/updates" title="News & updates" value={`${counts.updates} new`} label="From the Homely blog" />
      </div>
    </div>
  );
}

function QuickCard({ href, title, value, label }) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <Card style={{ height: "100%", transition: "border-color .15s ease" }}>
        <div style={{ fontSize: 13, color: C.muted, marginBottom: 6 }}>{title}</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 600, color: C.navy, marginBottom: 2 }}>{value}</div>
        <div style={{ fontSize: 12.5, color: C.green, fontWeight: 500 }}>{label} →</div>
      </Card>
    </Link>
  );
}
