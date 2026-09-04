"use client";

import { useState } from "react";
import Link from "next/link";
import { Pill, euro } from "@/components/ui/kit";
import { C, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";
import { STATUS_LABEL } from "@/lib/data/homes";
import { isSaved, toggleSaved } from "@/lib/data/savedHomes";

const STATUS_TONE = { available: "ok", "coming-soon": "neutral", reserved: "navy", sold: "muted" };

// Mirrors the Homely website's home card (photo, status pills, specs,
// "From (indicative)", "View home →"), in the account theme. The whole card
// links to the home's detail page; the save heart is the account addition.
export default function HomeCard({ home, onChange }) {
  const [saved, setSaved] = useState(isSaved(home.id));
  const [pop, setPop] = useState(0);

  const priceLabel = home.status === "coming-soon" ? (home.note || "Coming soon") : home.status === "sold" ? "Sold" : "From (indicative)";
  const cta = home.status === "coming-soon" ? "Join waitlist" : "View home";

  const heart = (e) => {
    e.preventDefault();
    const v = toggleSaved(home.id);
    setSaved(v);
    if (v) setPop((p) => p + 1);
    onChange && onChange();
  };

  return (
    <Link href={`/account/homes/${home.id}`} style={{ textDecoration: "none", display: "block" }}>
      <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, boxShadow: SHADOW.card, overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" }}>
        {/* Photo */}
        <div style={{ position: "relative", aspectRatio: "3 / 2", background: home.tone, overflow: "hidden" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={home.photo} alt={home.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: home.status === "sold" ? "grayscale(0.5)" : "none" }} />
          <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Pill tone={STATUS_TONE[home.status]}>{STATUS_LABEL[home.status]}</Pill>
            {home.status === "available" && home.note && <Pill tone="gold">{home.note}</Pill>}
          </div>
          <button type="button" aria-label={saved ? "Remove from saved" : "Save home"} onClick={heart}
            style={{ position: "absolute", top: 8, right: 8, width: 34, height: 34, borderRadius: 999, border: "none", background: "rgba(255,255,255,0.92)", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.12)" }}>
            <span key={pop} style={{ display: "grid", placeItems: "center", animation: pop ? "hm-pop .4s ease" : "none" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? C.coral : "none"} stroke={saved ? C.coral : C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20s-7-4.5-9.2-8.5C1.3 8.5 3 5.5 6 5.5c1.9 0 3.2 1.2 4 2.3.8-1.1 2.1-2.3 4-2.3 3 0 4.7 3 3.2 6C19 15.5 12 20 12 20z"/>
              </svg>
            </span>
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 16, display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 600, color: C.navy }}>{home.name}</div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 12 }}>{home.town}</div>
          <div style={{ display: "flex", gap: 8, fontSize: 12.5, color: C.body, marginBottom: 14 }}>
            <span>{home.beds}</span><span style={{ color: C.line }}>·</span><span>{home.baths} bath</span><span style={{ color: C.line }}>·</span><span>{home.sizeSqm} m²</span>
          </div>
          <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div style={{ fontSize: 11.5, color: C.muted }}>{priceLabel}</div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, color: C.green }}>{euro(home.monthly)}<span style={{ fontSize: 12.5, fontWeight: 500, color: C.muted }}>/mo</span></div>
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.green, whiteSpace: "nowrap", paddingBottom: 2 }}>{cta} →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
