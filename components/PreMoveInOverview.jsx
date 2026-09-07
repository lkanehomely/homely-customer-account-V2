"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, Button, Pill, H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { STAGES, stageIndex } from "@/lib/data/lifecycle";
import { documentsProgress } from "@/lib/data/documents";
import { getProfile } from "@/lib/data/profile";
import { getSavedIds, getViewed } from "@/lib/data/savedHomes";

// Overview for customers who haven't moved in yet — onboarding / preparing /
// approved. Payments + the ownership tracker are not shown yet; the focus is
// getting application-ready and choosing a home.
export default function PreMoveInOverview({ journey, stage }) {
  const [doc, setDoc] = useState({ done: 0, total: 13 });
  const [counts, setCounts] = useState({ saved: 0, viewings: 0 });
  const [profileDone, setProfileDone] = useState(true);

  useEffect(() => {
    setDoc(documentsProgress());
    const v = getViewed();
    setCounts({ saved: getSavedIds().length, viewings: Object.values(v).filter((x) => x.viewingBooked).length });
    const p = getProfile();
    setProfileDone(!!(p.phone && p.dob && p.addressLine1));
  }, []);

  const idx = stageIndex(stage);
  const docsComplete = doc.done >= doc.total;
  const approved = stage === "approved";

  const tasks = [
    { done: profileDone, title: "Complete your details", desc: "Confirm your contact and personal details.", href: "/account/account", cta: "Review details" },
    { done: docsComplete, title: "Upload your documents", desc: `${doc.done} of ${doc.total} in. We need these to assess you.`, href: "/account/documents", cta: docsComplete ? "View documents" : "Upload documents", primary: !docsComplete },
    { done: counts.viewings > 0, title: "Explore homes & book a viewing", desc: counts.saved ? `${counts.saved} saved · ${counts.viewings} viewing${counts.viewings === 1 ? "" : "s"} booked` : "Browse available homes and save your favourites.", href: "/account/homes", cta: "Browse homes" },
  ];
  const tasksDone = tasks.filter((t) => t.done).length;

  return (
    <div style={{ maxWidth: 880, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Your homeownership journey</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>Hi {journey.name} 👋</H>
      <Muted size={14.5} style={{ marginTop: 6, marginBottom: 18 }}>
        You're at <strong style={{ color: C.green }}>{STAGES[idx].label}</strong> — {STAGES[idx].blurb}
      </Muted>

      {/* Stage stepper */}
      <Card pad={20} style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 6 }}>
          {STAGES.slice(0, 4).map((s, i) => (
            <div key={s.id} style={{ flex: 1 }}>
              <div style={{ height: 6, borderRadius: 999, background: i <= idx ? C.green : C.line, transition: "background .3s ease" }} />
              <div style={{ fontSize: 11.5, marginTop: 7, color: i === idx ? C.navy : C.muted, fontWeight: i === idx ? 700 : 500 }}>{s.short}</div>
            </div>
          ))}
        </div>
      </Card>

      {approved ? (
        /* Approved & matched — home secured, awaiting move-in */
        <Card style={{ marginBottom: 18, overflow: "hidden" }} pad={0}>
          <div style={{ background: `linear-gradient(135deg, ${C.greenDeep}, ${C.green})`, padding: 22, display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ width: 120, height: 100, borderRadius: RADIUS.md, background: `linear-gradient(160deg, ${journey.home.tone}, #6FBFA0)`, flexShrink: 0, display: "grid", placeItems: "center" }}>
              <svg viewBox="0 0 120 100" width="100" height="84" aria-hidden><polyline points="30,52 60,28 90,52" fill="none" stroke="#14362A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M38 52 L38 80 L82 80 L82 52" fill="#14362A" opacity="0.14" stroke="#14362A" strokeWidth="3.5"/><rect x="54" y="64" width="12" height="16" rx="1" fill="#14362A"/></svg>
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <Pill tone="coral">🎉 You're approved</Pill>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, color: "#F5F1E6", margin: "8px 0 4px" }}>{journey.home.address}</div>
              <div style={{ color: C.sage, fontSize: 13.5 }}>{journey.home.type} · BER {journey.home.ber}</div>
            </div>
          </div>
          <div style={{ padding: 20 }}>
            <Muted size={13.5} style={{ lineHeight: 1.6 }}>
              We're securing your home and handling the legal side. Once you move in, your
              <strong> payments</strong> and <strong>ownership tracker</strong> will unlock here — every payment building towards owning it.
            </Muted>
            <div style={{ marginTop: 14 }}><Button href="/account/journey" variant="primary" size="sm">See my journey</Button></div>
          </div>
        </Card>
      ) : (
        /* Onboarding / preparing — get application-ready */
        <Card style={{ marginBottom: 18 }} pad={20}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, gap: 12, flexWrap: "wrap" }}>
            <H size={18}>Get application-ready</H>
            <span style={{ fontSize: 12.5, color: C.muted }}><strong style={{ color: C.green }}>{tasksDone}</strong> of {tasks.length} done</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {tasks.map((t, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", borderRadius: RADIUS.md, border: `1px solid ${t.done ? C.lineSoft : C.line}`, background: t.done ? C.greenTint : C.surface }}>
                <span style={{ width: 26, height: 26, borderRadius: 999, flexShrink: 0, display: "grid", placeItems: "center", background: t.done ? C.green : C.surface, border: `2px solid ${t.done ? C.green : C.line}` }}>
                  {t.done ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg> : <span style={{ fontSize: 12, color: C.muted, fontWeight: 700 }}>{i + 1}</span>}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>{t.title}</div>
                  <Muted size={12.5}>{t.desc}</Muted>
                </div>
                <Button href={t.href} variant={t.primary ? "primary" : "ghost"} size="sm">{t.cta}</Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quick links */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
        <QuickCard href="/account/documents" title="Documents" label="Your uploads & status" />
        <QuickCard href="/account/homes" title="Available homes" label="Browse & book viewings" />
        <QuickCard href="/account/saved" title="My Saved Homes" label="Saved & viewed" />
        <QuickCard href="/account/calculator" title="Affordability" label="What you could afford" />
      </div>
    </div>
  );
}

function QuickCard({ href, title, label }) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <Card style={{ height: "100%" }} pad={16}>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.navy, marginBottom: 3 }}>{title}</div>
        <div style={{ fontSize: 12.5, color: C.green, fontWeight: 500 }}>{label} →</div>
      </Card>
    </Link>
  );
}
