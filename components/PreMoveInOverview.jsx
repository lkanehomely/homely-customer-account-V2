"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, Button, Pill, H, Muted, Eyebrow } from "@/components/ui/kit";
import ContactTeam from "@/components/ContactTeam";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { STAGES, stageIndex } from "@/lib/data/lifecycle";
import { documentsProgress } from "@/lib/documents";
import { loadProfile, saveProfile, HOME_PREFERENCES } from "@/lib/profile";
import { currentUser } from "@/lib/session";
import { getSavedIds, getViewed } from "@/lib/savedHomes";

// Overview for customers who haven't moved in yet (getting ready / approved).
// Payments + the ownership tracker aren't shown yet; the focus is getting
// application-ready, choosing how to find a home, and setting expectations.
export default function PreMoveInOverview({ journey, stage }) {
  const [doc, setDoc] = useState({ done: 0, total: 13 });
  const [counts, setCounts] = useState({ saved: 0, viewings: 0 });
  const [profileDone, setProfileDone] = useState(true);
  const [pref, setPref] = useState(null);
  const [firstName, setFirstName] = useState("there");

  useEffect(() => {
    documentsProgress().then(setDoc);
    (async () => {
      const [ids, v] = await Promise.all([getSavedIds(), getViewed()]);
      setCounts({ saved: ids.length, viewings: Object.values(v).filter((x) => x.viewingBooked).length });
    })();
    (async () => {
      const p = await loadProfile();
      setProfileDone(!!(p.phone && p.dob && p.addressLine1));
      setPref(p.homePreference);
      // Greet by the real profile name; if the profile is still sparse (new
      // user), fall back to the signed-in identity, then a neutral "there" —
      // never the demo persona.
      if (p.firstName) setFirstName(p.firstName);
      else { const u = await currentUser(); if (u?.name) setFirstName(u.name); }
    })();
  }, []);

  const idx = stageIndex(stage);
  const docsComplete = doc.done >= doc.total;
  const approved = stage === "approved";
  const prefInfo = pref ? HOME_PREFERENCES[pref] : null;

  const choose = (id) => { setPref(id); saveProfile({ homePreference: id }); };
  const clearPref = () => { setPref(null); saveProfile({ homePreference: null }); };

  const subtitle = approved
    ? "Great news — you're approved and we're securing your home."
    : "Let's get you application-ready — upload your documents and choose how you'd like to find your home.";

  const tasks = [
    { done: profileDone, title: "Complete your details", desc: "Confirm your contact and personal details.", href: "/account/account", cta: "Review details" },
    { done: docsComplete, title: "Upload your documents", desc: `${doc.done} of ${doc.total} in. We need these to assess you.`, href: "/account/documents", cta: docsComplete ? "View documents" : "Upload documents", primary: !docsComplete },
    { done: !!pref, title: "Choose how you'll find your home", desc: prefInfo ? prefInfo.label : "Our available homes, or your own — we'll assess it.", href: null, cta: null },
    { done: counts.viewings > 0, title: "Explore homes & book a viewing", desc: counts.saved ? `${counts.saved} saved · ${counts.viewings} viewing${counts.viewings === 1 ? "" : "s"} booked` : "Browse available homes and save your favourites.", href: "/account/homes", cta: "Browse homes" },
  ];
  const tasksDone = tasks.filter((t) => t.done).length;

  return (
    <div style={{ maxWidth: 880, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Your homeownership journey</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>Hi {firstName} 👋</H>
      <Muted size={14.5} style={{ marginTop: 6, marginBottom: 18 }}>{subtitle}</Muted>

      {/* Stage stepper (up to moved-in) — the "where you are" lens */}
      <Card pad={20} style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
          <Eyebrow>Where you are</Eyebrow>
          <Link href="/account/journey" style={{ fontSize: 12, color: C.green, fontWeight: 600, textDecoration: "none" }}>Full journey →</Link>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {STAGES.slice(0, 3).map((s, i) => (
            <div key={s.id} style={{ flex: 1 }}>
              <div style={{ height: 6, borderRadius: 999, background: i <= idx ? C.green : C.line, transition: "background .3s ease" }} />
              <div style={{ fontSize: 11.5, marginTop: 7, color: i === idx ? C.navy : C.muted, fontWeight: i === idx ? 700 : 500 }}>{s.short}</div>
            </div>
          ))}
        </div>
      </Card>

      {approved ? (
        <ApprovedHome journey={journey} pref={pref} />
      ) : (
        <>
          {/* Preference: how to find your home */}
          {!pref ? (
            <Card style={{ marginBottom: 18 }} pad={20}>
              <H size={18}>How would you like to find your home?</H>
              <Muted size={13} style={{ marginTop: 4, marginBottom: 14 }}>This shapes your timeline — you can change it any time.</Muted>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }} className="hm-pref-grid">
                {Object.values(HOME_PREFERENCES).map((p) => (
                  <button key={p.id} type="button" onClick={() => choose(p.id)}
                    style={{ textAlign: "left", padding: 16, borderRadius: RADIUS.md, border: `1.5px solid ${C.line}`, background: "#fff", cursor: "pointer", fontFamily: FONT }}>
                    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15.5, fontWeight: 600, color: C.navy, marginBottom: 4 }}>{p.label}</div>
                    <div style={{ fontSize: 12.5, color: C.muted, marginBottom: 10 }}>{p.blurb}</div>
                    <span style={{ fontSize: 12, color: C.coralInk, fontWeight: 600 }}>{p.timelineTitle} →</span>
                  </button>
                ))}
              </div>
              <style>{`@media (max-width: 560px){ .hm-pref-grid{ grid-template-columns: 1fr !important; } }`}</style>
            </Card>
          ) : (
            <Timeline info={prefInfo} onChange={clearPref} />
          )}

          {/* Get application-ready checklist */}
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
                  {t.cta && <Button href={t.href} variant={t.primary ? "primary" : "ghost"} size="sm">{t.cta}</Button>}
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {/* Contact the team */}
      <div style={{ marginBottom: 18 }}>
        <ContactTeam />
      </div>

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

// Expected-timeline card, tailored to the customer's choice, with a per-step
// 'i' that expands an explainer.
function Timeline({ info, onChange }) {
  const [open, setOpen] = useState({});
  return (
    <Card style={{ marginBottom: 18, background: C.coralSoft, borderColor: "#F3D2D5" }} pad={20}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div>
          <Eyebrow>What to expect</Eyebrow>
          <H size={19} style={{ margin: "6px 0 6px" }}>{info.timelineTitle}</H>
        </div>
        <button type="button" onClick={onChange} style={{ background: "none", border: "none", color: C.coralInk, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: FONT, whiteSpace: "nowrap" }}>Change</button>
      </div>
      <Muted size={13.5} style={{ color: "#8a6c6e", marginBottom: 14, lineHeight: 1.6 }}>{info.timelineBody}</Muted>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {info.steps.map((s, i) => {
          const last = i === info.steps.length - 1;
          const isOpen = !!open[i];
          return (
            <div key={i} style={{ position: "relative", paddingBottom: last ? 0 : 14 }}>
              {!last && <span style={{ position: "absolute", left: 8, top: 20, bottom: 0, width: 2, background: "#EEC9CD" }} />}
              <div style={{ display: "flex", gap: 12 }}>
                <span style={{ width: 18, height: 18, borderRadius: 999, background: "#fff", border: `2px solid ${C.coral}`, flexShrink: 0, zIndex: 1, marginTop: 1 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13.5, color: C.ink, fontWeight: 500 }}>
                      {s.label}
                      {s.info && (
                        <button type="button" onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}
                          aria-label={`More about "${s.label}"`} aria-expanded={isOpen}
                          style={{ width: 17, height: 17, borderRadius: 999, border: `1px solid ${C.coral}`, background: isOpen ? C.coral : "transparent", color: isOpen ? "#fff" : C.coralInk, fontSize: 11, fontWeight: 700, fontStyle: "italic", fontFamily: "Georgia, serif", cursor: "pointer", display: "grid", placeItems: "center", lineHeight: 1, padding: 0 }}>i</button>
                      )}
                    </span>
                    {s.note && <span style={{ fontSize: 12, color: C.coralInk, fontWeight: 600 }}>{s.note}</span>}
                  </div>
                  {isOpen && s.info && (
                    <div style={{ marginTop: 8, background: "rgba(255,255,255,0.7)", border: "1px solid #F0C3C7", borderRadius: RADIUS.sm, padding: "10px 12px", fontSize: 12.5, color: "#7a5c5e", lineHeight: 1.55 }}>
                      {s.info}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// Approved & matched — home secured, awaiting move-in.
function ApprovedHome({ journey, pref }) {
  const info = pref ? HOME_PREFERENCES[pref] : null;
  return (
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
          <strong> payments</strong> and <strong>ownership tracker</strong> will unlock here.
        </Muted>
        <div style={{ marginTop: 14 }}><Button href="/account/journey" variant="primary" size="sm">See my journey</Button></div>
      </div>
    </Card>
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
