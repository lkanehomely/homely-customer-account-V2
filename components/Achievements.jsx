"use client";

import { C, FONT, RADIUS } from "@/lib/theme";

// A horizontal strip of milestone badges — earned ones filled, the "next" one
// highlighted as the goal to reach for, later ones locked. The core gamified
// element: visible, accumulating progress.

function Badge({ a, isNext }) {
  const earned = a.earned;
  const bg = earned ? C.green : isNext ? C.coralSoft : C.surface;
  const border = earned ? C.green : isNext ? "#F0C3C7" : C.line;
  const fg = earned ? "#fff" : isNext ? C.coralInk : C.muted;
  return (
    <div
      title={a.note}
      style={{
        flex: "0 0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        width: 104,
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 999,
          background: bg,
          border: `1.5px solid ${border}`,
          display: "grid",
          placeItems: "center",
          boxShadow: earned ? "0 4px 12px rgba(46,90,66,0.25)" : "none",
          position: "relative",
        }}
      >
        {earned ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
        ) : isNext ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill={C.coralInk} stroke="none"><path d="M12 2l2.4 6.9H22l-5.8 4.3 2.2 7L12 16.9 5.6 20.2l2.2-7L2 8.9h7.6z" /></svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        )}
        {isNext && (
          <span style={{ position: "absolute", bottom: -6, background: C.coralInk, color: "#fff", fontSize: 8.5, fontWeight: 700, padding: "1px 6px", borderRadius: 999, letterSpacing: "0.04em" }}>NEXT</span>
        )}
      </div>
      <span style={{ fontSize: 11.5, lineHeight: 1.25, color: earned ? C.ink : isNext ? C.coralInk : C.muted, fontWeight: earned || isNext ? 600 : 500, fontFamily: FONT }}>
        {a.label}
      </span>
    </div>
  );
}

export default function Achievements({ achievements, earnedCount, total, nextId }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 13, color: C.muted }}>
          <strong style={{ color: C.green }}>{earnedCount}</strong> of {total} milestones reached
        </span>
      </div>
      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6, marginTop: 12 }}>
        {achievements.map((a) => (
          <Badge key={a.id} a={a} isNext={a.id === nextId} />
        ))}
      </div>
    </div>
  );
}
