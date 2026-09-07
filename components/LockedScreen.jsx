"use client";

import Link from "next/link";
import { H, Muted, Eyebrow, Button } from "@/components/ui/kit";
import { C, RADIUS } from "@/lib/theme";

// Friendly "this unlocks later in your journey" placeholder for gated screens.
export function LockedScreen({ eyebrow, title, body, cta }) {
  return (
    <div style={{ maxWidth: 620, margin: "40px auto", textAlign: "center", animation: "hm-fade-up .4s ease both" }}>
      <div style={{ width: 64, height: 64, borderRadius: 999, background: C.greenTint, display: "grid", placeItems: "center", margin: "0 auto 18px" }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
      </div>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <H size={24} style={{ marginTop: 8 }}>{title}</H>
      <Muted size={14.5} style={{ marginTop: 10, lineHeight: 1.6 }}>{body}</Muted>
      <div style={{ marginTop: 22, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        {cta ? cta : <Button href="/account/journey" variant="ghost">See my journey</Button>}
      </div>
    </div>
  );
}
