"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pill, euro } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";
import { STATUS_LABEL } from "@/lib/homes";
import { planForHome } from "@/lib/data/affordability";
import { isSaved, toggleSaved, getViewed, isWaitlisted, joinWaitlist } from "@/lib/savedHomes";
import { requestViewing } from "@/lib/scheduling";

const STATUS_TONE = { available: "ok", "coming-soon": "neutral", reserved: "navy", sold: "muted" };

// Mirrors the Homely website's home card (photo, status pills, specs,
// "From (indicative)"), in the account theme — plus the account's own actions:
// save, book a viewing, and a link to model the home's plan.
export default function HomeCard({ home, onChange }) {
  const [saved, setSaved] = useState(false);
  const [pop, setPop] = useState(0);
  const [viewing, setViewing] = useState(false);
  const [justBooked, setJustBooked] = useState(false);
  const [waitlisted, setWaitlisted] = useState(false);

  useEffect(() => {
    isSaved(home.id).then(setSaved);
    getViewed().then((v) => setViewing(!!v[home.id]?.viewingBooked));
    isWaitlisted(home.id).then(setWaitlisted);
  }, [home.id]);

  const canView = home.status === "available" || home.status === "reserved";
  const plan = planForHome(home);
  const priceLabel = home.status === "coming-soon" ? (home.availableFrom ? `Available ${home.availableFrom}` : "Coming soon") : home.status === "sold" ? "Sold" : "From (indicative)";

  // Multi-unit development: list the dev at summary level, show per-unit on detail.
  const isDev = (home.types?.length ?? 0) > 0;
  const unitTypeCount = isDev ? home.types.length : 0;
  const unitsAvailable = isDev
    ? home.types.map((u) => u.availableCount).filter((n) => typeof n === "number").reduce((a, b) => a + b, 0) || null
    : null;
  const fromRent = isDev
    ? home.types.map((u) => u.rent).filter((n) => typeof n === "number").sort((a, b) => a - b)[0]
    : home.monthly;

  const heart = async (e) => {
    e.preventDefault();
    const v = await toggleSaved(home.id);
    setSaved(v);
    if (v) setPop((p) => p + 1);
    onChange && onChange();
  };
  const book = async (e) => {
    e.preventDefault();
    await requestViewing(home.id);
    setViewing(true);
    setJustBooked(true);
    onChange && onChange();
  };

  return (
    <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, boxShadow: SHADOW.card, overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Photo — links to detail. 4:3 to match the Homely marketing site's PropertyCard. */}
      <Link href={`/account/homes/${home.id}`} style={{ display: "block", position: "relative", aspectRatio: "4 / 3", background: home.tone, overflow: "hidden" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={home.photo} alt={home.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: home.status === "sold" ? "grayscale(0.5)" : "none" }} />
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Pill tone={STATUS_TONE[home.status]}>{STATUS_LABEL[home.status]}</Pill>
          {home.status !== "sold" && isDev && unitsAvailable ? (
            <Pill tone="gold">{unitsAvailable} home{unitsAvailable === 1 ? "" : "s"} available</Pill>
          ) : home.status === "available" && home.remaining ? (
            <Pill tone="gold">{home.remaining}</Pill>
          ) : null}
        </div>
        <button type="button" aria-label={saved ? "Remove from saved" : "Save home"} onClick={heart}
          style={{ position: "absolute", top: 8, right: 8, width: 34, height: 34, borderRadius: 999, border: "none", background: "rgba(255,255,255,0.92)", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.12)" }}>
          <span key={pop} style={{ display: "grid", placeItems: "center", animation: pop ? "hm-pop .4s ease" : "none" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? C.coral : "none"} stroke={saved ? C.coral : C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20s-7-4.5-9.2-8.5C1.3 8.5 3 5.5 6 5.5c1.9 0 3.2 1.2 4 2.3.8-1.1 2.1-2.3 4-2.3 3 0 4.7 3 3.2 6C19 15.5 12 20 12 20z"/>
            </svg>
          </span>
        </button>
      </Link>

      {/* Body */}
      <div style={{ padding: 20, display: "flex", flexDirection: "column", flex: 1 }}>
        <Link href={`/account/homes/${home.id}`} style={{ textDecoration: "none" }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 600, color: C.navy }}>{home.name}</div>
          {home.town && (
            <div style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: C.muted }}>
              <IconMapPin /> {home.town}
            </div>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", fontSize: 13.5, color: C.body, marginTop: 14 }}>
            {isDev ? (
              <>
                <span>{unitTypeCount} unit type{unitTypeCount === 1 ? "" : "s"}</span>
                {home.beds && <span>· {home.beds}</span>}
              </>
            ) : (
              <>
                {home.beds && <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><IconBed /> {home.beds}</span>}
                {home.baths != null && <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><IconBath /> {home.baths} bath</span>}
                {home.sizeSqm != null && <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><IconArea /> {home.sizeSqm} m²</span>}
              </>
            )}
          </div>
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.lineSoft}` }}>
            <div style={{ fontSize: 12, color: C.muted }}>{isDev ? "From" : priceLabel}</div>
            <div style={{ marginTop: 2 }}>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, color: C.navy }}>{euro(fromRent)}</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.muted }}>/mo</span>
            </div>
          </div>
        </Link>

        {/* Affordability tie-in */}
        <Link href={`/account/calculator?home=${home.id}`} style={{ textDecoration: "none", marginBottom: 12, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: C.coralInk, fontWeight: 600 }}>
          <span aria-hidden>◆</span> Build ~{euro(plan.valueBuilt)} towards owning →
        </Link>

        {/* Actions */}
        <div style={{ marginTop: "auto", display: "flex", gap: 8 }}>
          {canView ? (
            viewing ? (
              <Pill tone="ok">{justBooked ? "🎉 Viewing booked" : "✓ Viewing booked"}</Pill>
            ) : (
              <button type="button" onClick={book} style={btn(true)}>Book a viewing</button>
            )
          ) : waitlisted ? (
            <Pill tone="ok">✓ On the waitlist</Pill>
          ) : (
            <button type="button" onClick={async (e) => { e.preventDefault(); await joinWaitlist(home.id); setWaitlisted(true); onChange && onChange(); }} style={btn(true)}>Join waitlist</button>
          )}
          <Link href={`/account/homes/${home.id}`} style={{ ...btn(false), textDecoration: "none", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>View home</Link>
        </div>
      </div>
    </div>
  );
}

function btn(primary) {
  return {
    flex: 1, padding: "9px 12px", borderRadius: RADIUS.pill, cursor: "pointer", fontFamily: FONT, fontSize: 13, fontWeight: 500, textAlign: "center",
    border: `1px solid ${primary ? C.green : C.line}`, background: primary ? C.green : "#fff", color: primary ? "#fff" : C.body,
  };
}

// Inline lucide-style icons so we match the Homely marketing site's spec row
// without pulling in a dependency.
const icon = (size = 15) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
});
function IconMapPin() {
  return (<svg {...icon(14)}><path d="M20 10c0 7-8 13-8 13s-8-6-8-13a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>);
}
function IconBed() {
  return (<svg {...icon(15)}><path d="M2 20V4"/><path d="M2 17h20"/><path d="M22 20v-6a3 3 0 0 0-3-3h-8v6"/><circle cx="6.5" cy="13" r="2.5"/></svg>);
}
function IconBath() {
  return (<svg {...icon(15)}><path d="M9 6V2h6v4"/><path d="M4 10h16a1 1 0 0 1 1 1v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3a1 1 0 0 1 1-1Z"/><path d="M5 22l1-4"/><path d="M19 22l-1-4"/></svg>);
}
function IconArea() {
  return (<svg {...icon(15)}><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>);
}
