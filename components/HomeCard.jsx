"use client";

import { useState } from "react";
import Link from "next/link";
import { Pill, euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";
import { STATUS_LABEL } from "@/lib/data/homes";
import { planForHome } from "@/lib/data/affordability";
import { isSaved, toggleSaved, markViewed, bookViewing, getViewed } from "@/lib/data/savedHomes";

const STATUS_TONE = { available: "ok", "coming-soon": "gold", reserved: "navy", sold: "muted" };

export default function HomeCard({ home, onChange }) {
  const [saved, setSaved] = useState(isSaved(home.id));
  const [pop, setPop] = useState(0);
  const [viewing, setViewing] = useState(!!getViewed()[home.id]?.viewingBooked);
  const [justBooked, setJustBooked] = useState(false);

  const canView = home.status === "available" || home.status === "reserved";
  const plan = planForHome(home);

  const heart = () => {
    const v = toggleSaved(home.id);
    setSaved(v);
    if (v) setPop((p) => p + 1);
    onChange && onChange();
  };
  const view = () => { markViewed(home.id); onChange && onChange(); };
  const book = () => { bookViewing(home.id); setViewing(true); setJustBooked(true); onChange && onChange(); };

  return (
    <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, boxShadow: SHADOW.card, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {/* Artwork */}
      <div style={{ height: 120, background: `linear-gradient(135deg, ${home.tone} 0%, ${C.surface} 160%)`, position: "relative" }}>
        <svg viewBox="0 0 240 120" width="100%" height="120" style={{ display: "block" }} aria-hidden>
          <polyline points="70,74 120,44 170,74" fill="none" stroke={C.navy} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
          <path d="M82 74 L82 104 L158 104 L158 74" fill="none" stroke={C.navy} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
          <rect x="112" y="88" width="16" height="16" rx="1.5" fill={C.navy} opacity="0.85" />
        </svg>
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
          <Pill tone={STATUS_TONE[home.status]}>{home.note || STATUS_LABEL[home.status]}</Pill>
          {home.status === "available" && <Pill tone="coral">Could be yours</Pill>}
        </div>
        <button type="button" aria-label={saved ? "Remove from saved" : "Save home"} onClick={heart}
          style={{ position: "absolute", top: 8, right: 8, width: 32, height: 32, borderRadius: 999, border: "none", background: "rgba(255,255,255,0.92)", cursor: "pointer", display: "grid", placeItems: "center" }}>
          <span key={pop} style={{ display: "grid", placeItems: "center", animation: pop ? "hm-pop .4s ease" : "none" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill={saved ? C.coral : "none"} stroke={saved ? C.coral : C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20s-7-4.5-9.2-8.5C1.3 8.5 3 5.5 6 5.5c1.9 0 3.2 1.2 4 2.3.8-1.1 2.1-2.3 4-2.3 3 0 4.7 3 3.2 6C19 15.5 12 20 12 20z"/>
            </svg>
          </span>
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: 14, display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.navy }}>{home.name}</div>
        <div style={{ fontSize: 12.5, color: C.muted, marginBottom: 8 }}>{home.town}</div>
        <div style={{ display: "flex", gap: 12, fontSize: 12.5, color: C.body, marginBottom: 10 }}>
          <span>{home.beds}</span><span>·</span><span>{home.baths} bath</span><span>·</span><span>{home.sizeSqm} m²</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 700, color: C.green }}>{euro(home.monthly)}</span>
          <span style={{ fontSize: 12, color: C.muted }}>/mo indicative</span>
        </div>

        {/* Affordability tie-in */}
        <Link href={`/account/calculator?home=${home.id}`} style={{ textDecoration: "none", marginTop: 8, marginBottom: 12, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: C.coralInk, fontWeight: 600 }}>
          <span aria-hidden>◆</span> Build ~{euro(plan.valueBuilt)} towards owning · see your plan →
        </Link>

        <div style={{ marginTop: "auto", display: "flex", gap: 8 }}>
          {canView ? (
            viewing ? (
              <Pill tone="ok">{justBooked ? "🎉 Viewing booked" : "✓ Viewing booked"}</Pill>
            ) : (
              <button type="button" onClick={book} style={btn(true)}>Book a viewing</button>
            )
          ) : (
            <button type="button" style={btn(false)}>Join waitlist</button>
          )}
          <button type="button" onClick={view} style={btn(false)}>View home</button>
        </div>
      </div>
    </div>
  );
}

function btn(primary) {
  return {
    flex: 1, padding: "9px 12px", borderRadius: RADIUS.pill, cursor: "pointer", fontFamily: FONT, fontSize: 12.5, fontWeight: 600,
    border: `1px solid ${primary ? C.green : C.line}`, background: primary ? C.green : "#fff", color: primary ? "#fff" : C.body,
  };
}
