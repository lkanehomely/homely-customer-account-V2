"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, Button, Pill, H, Muted, Eyebrow, euro } from "@/components/ui/kit";
import Modal from "@/components/Modal";
import { C, FONT, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";
import { getHome, STATUS_LABEL } from "@/lib/homes";
import { planForHome, allInMonthly } from "@/lib/data/affordability";
import { isSaved, toggleSaved, markViewed, getViewed, isWaitlisted, joinWaitlist } from "@/lib/savedHomes";
import { requestViewing } from "@/lib/scheduling";
import { getApplications, applyForHome, APPLICATION_STATUS_LABEL } from "@/lib/applications";
import { documentsComplete, documentsProgress } from "@/lib/documents";

const STATUS_TONE = { available: "ok", "coming-soon": "neutral", reserved: "navy", sold: "muted" };

export default function HomeDetailPage() {
  const { id } = useParams();
  const [home, setHome] = useState(null);
  const [active, setActive] = useState(0); // gallery index
  const [saved, setSaved] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [justBooked, setJustBooked] = useState(false);
  const [applied, setApplied] = useState(false);
  const [gate, setGate] = useState(false);
  const [waitlisted, setWaitlisted] = useState(false);
  const [appStatus, setAppStatus] = useState(null);
  const [docProg, setDocProg] = useState({ done: 0, total: 0 });

  useEffect(() => {
    getHome(id).then(async (h) => {
      if (!h) return;
      setHome(h);
      markViewed(h.id);
      setSaved(await isSaved(h.id));
      const v = await getViewed();
      setViewing(!!v[h.id]?.viewingBooked);
      const mine = (await getApplications()).find((a) => a.homeId === h.id);
      setApplied(!!mine);
      setAppStatus(mine?.status || null);
      setWaitlisted(await isWaitlisted(h.id));
    });
    documentsProgress().then(setDocProg);
  }, [id]);

  if (!home) return <div style={{ maxWidth: 1000, margin: "0 auto" }}><Muted>Loading…</Muted></div>;

  const canView = home.status === "available" || home.status === "reserved";
  const plan = planForHome(home);
  const gallery = home.gallery && home.gallery.length ? home.gallery : [home.photo];

  const heart = async () => { setSaved(await toggleSaved(home.id)); };
  const book = async () => { await requestViewing(home.id); setViewing(true); setJustBooked(true); };
  const apply = async () => {
    if (!(await documentsComplete())) { setGate(true); return; }
    await applyForHome(home.id);
    setApplied(true);
    setAppStatus("under-review");
  };

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Link href="/account/homes" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: C.muted, fontSize: 13, textDecoration: "none", marginBottom: 14 }}>← All homes</Link>

      <div style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr", gap: 24, alignItems: "start" }} className="hm-detail-grid">
        {/* Left: gallery + content */}
        <div>
          {/* Gallery */}
          <div style={{ position: "relative", borderRadius: RADIUS.xl, overflow: "hidden", boxShadow: SHADOW.card }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gallery[active]} alt={home.name} style={{ width: "100%", height: 360, objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", top: 14, left: 14, display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Pill tone={STATUS_TONE[home.status]}>{STATUS_LABEL[home.status]}</Pill>
              {home.remaining && <Pill tone="gold">{home.remaining}</Pill>}
              {home.propertyType && <Pill tone="navy">{home.propertyType}</Pill>}
            </div>
            <button type="button" aria-label={saved ? "Remove from saved" : "Save home"} onClick={heart}
              style={{ position: "absolute", top: 12, right: 12, width: 38, height: 38, borderRadius: 2, border: "none", background: "rgba(255,255,255,0.92)", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.14)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? C.coral : "none"} stroke={saved ? C.coral : C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.5-9.2-8.5C1.3 8.5 3 5.5 6 5.5c1.9 0 3.2 1.2 4 2.3.8-1.1 2.1-2.3 4-2.3 3 0 4.7 3 3.2 6C19 15.5 12 20 12 20z"/></svg>
            </button>
          </div>
          {gallery.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginTop: 10, overflowX: "auto", paddingBottom: 2 }}>
              {gallery.map((g, i) => (
                <button key={i} type="button" onClick={() => setActive(i)}
                  style={{ flex: "0 0 auto", width: 84, height: 60, borderRadius: RADIUS.sm, overflow: "hidden", border: `2px solid ${i === active ? C.green : "transparent"}`, padding: 0, cursor: "pointer", background: "none" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt={`${home.name} ${i + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </button>
              ))}
            </div>
          )}

          {/* Title */}
          <div style={{ marginTop: 20 }}>
            <H size={28}>{home.name}</H>
            <Muted size={14.5} style={{ marginTop: 4 }}>{home.town}</Muted>
            <div style={{ display: "flex", gap: 16, marginTop: 12, fontSize: 14, color: C.body, flexWrap: "wrap" }}>
              <span><strong>{home.beds.replace(/\bbed\b/, "bedrooms")}</strong></span>
              <span><strong>{home.baths}</strong> bathroom{home.baths > 1 ? "s" : ""}</span>
              <span><strong>{home.sizeSqm}</strong> m²</span>
              <span>BER <strong>{home.ber}</strong></span>
            </div>
          </div>

          <Muted size={14} style={{ marginTop: 16, lineHeight: 1.6 }}>{home.blurb}</Muted>

          {/* Features */}
          {home.features?.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <H size={18} style={{ marginBottom: 12 }}>Features</H>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "8px 20px" }}>
                {home.features.map((f, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 13.5, color: C.body }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 2 }}><path d="M20 6 9 17l-5-5"/></svg>
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Unit types */}
          {home.types?.length > 0 && (
            <div style={{ marginTop: 26 }}>
              <H size={18} style={{ marginBottom: 12 }}>Available unit types</H>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {home.types.map((t, i) => {
                  const specLine = t.spec || [t.beds, t.propertyType, t.sizeSqm ? `${t.sizeSqm} m²` : null].filter(Boolean).join(" · ");
                  const badge = t.status === "reserved" ? { tone: "navy", label: "Reserved" }
                              : t.status === "sold" ? { tone: "navy", label: "Purchased" }
                              : (typeof t.availableCount === "number" && t.availableCount > 0) ? { tone: "gold", label: `${t.availableCount} available` }
                              : t.remaining ? { tone: "gold", label: t.remaining }
                              : t.note ? { tone: /reserved/i.test(t.note) ? "navy" : "gold", label: t.note }
                              : null;
                  return (
                    <Card key={i} pad={16} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <div>
                        {badge && <div style={{ marginBottom: 4 }}><Pill tone={badge.tone}>{badge.label}</Pill></div>}
                        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.navy }}>{t.name}</div>
                        {specLine && <Muted size={12.5}>{specLine}</Muted>}
                      </div>
                      <div style={{ textAlign: "right" }}>
                        {t.rent ? (
                          <>
                            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 700, color: C.green }}>{euro(t.rent)}<span style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>/mo</span></div>
                            {t.option && <Muted size={11.5}>+ {euro(t.option)} option</Muted>}
                          </>
                        ) : (
                          <Muted size={12}>Price on application</Muted>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
              {home.placeholder && <Muted size={11.5} style={{ marginTop: 10 }}>Indicative figures, final pricing confirmed on application.</Muted>}
            </div>
          )}
        </div>

        {/* Right: pricing + actions (sticky) */}
        <div style={{ position: "sticky", top: 12 }}>
          <Card pad={20}>
            <PriceRow label="Indicative monthly rent" value={`${euro(home.monthly)}/mo`} big />
            <div style={{ height: 12 }} />
            <PriceRow label="Indicative price" value={euro(home.price)} />
            <PriceRow label="Setup fee" value={euro(home.setupFee)} />
            <PriceRow label="Term" value={home.term} last={!home.availableFrom} />
            {home.availableFrom && <PriceRow label="Available" value={home.availableFrom} last />}

            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
              {canView ? (
                applied ? (
                  <div style={{ textAlign: "center", background: C.greenTint, borderRadius: RADIUS.md, padding: "10px 12px" }}>
                    <Pill tone="ok">✓ Applied · {APPLICATION_STATUS_LABEL[appStatus] || APPLICATION_STATUS_LABEL["under-review"]}</Pill>
                    <Muted size={11.5} style={{ marginTop: 6 }}>Our team is reviewing you for this home.</Muted>
                  </div>
                ) : (
                  <Button variant="primary" full onClick={apply}>Apply for this home</Button>
                )
              ) : home.status === "coming-soon" ? (
                waitlisted ? (
                  <div style={{ textAlign: "center", background: C.greenTint, borderRadius: RADIUS.md, padding: "10px 12px" }}>
                    <Pill tone="ok">✓ You're on the waitlist</Pill>
                    <Muted size={11.5} style={{ marginTop: 6 }}>We'll let you know the moment it's available{home.availableFrom ? ` (${home.availableFrom})` : ""}.</Muted>
                  </div>
                ) : (
                  <Button variant="primary" full onClick={async () => { await joinWaitlist(home.id); setWaitlisted(true); }}>Join the waitlist</Button>
                )
              ) : (
                <div style={{ textAlign: "center", background: C.paper, border: `1px solid ${C.line}`, borderRadius: RADIUS.md, padding: "10px 12px" }}>
                  <Muted size={12.5}>{home.status === "sold" ? "This home has been purchased." : home.status === "occupied" || home.status === "let" ? "This home is currently occupied." : "This home is no longer available."}</Muted>
                </div>
              )}
              <Button variant="ghost" full href={`/account/calculator?home=${home.id}`}>Estimate my plan</Button>
              {canView && (
                viewing ? (
                  <div style={{ textAlign: "center" }}><Pill tone="ok">{justBooked ? "Viewing booked, we'll confirm" : "Viewing booked"}</Pill></div>
                ) : (
                  <Button variant="ghost" full onClick={book}>Book a viewing call</Button>
                )
              )}
            </div>

            <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.lineSoft}` }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 700, color: C.coralInk }}>{euro(plan.valueBuilt)}</span>
                <span style={{ fontSize: 12.5, color: C.body }}>you'd build towards owning</span>
              </div>
              <Muted size={11.5} style={{ marginTop: 2 }}>≈ {euro(allInMonthly(home.monthly))}/mo all-in · over {plan.termYears} years · indicative</Muted>
            </div>
          </Card>
        </div>
      </div>

      {/* Document-completeness gate */}
      <Modal
        open={gate}
        onClose={() => setGate(false)}
        icon="📄"
        title="Finish your documents first"
        actions={[
          <Button key="go" variant="primary" href="/account/documents">Complete my documents</Button>,
          <Button key="later" variant="ghost" onClick={() => setGate(false)}>Not now</Button>,
        ]}
      >
        Before you can apply for a home, we need all your documents uploaded so we can
        assess you properly. You've got <strong>{docProg.done} of {docProg.total}</strong> in
        so far. You can still book a viewing in the meantime.
      </Modal>

      <style>{`@media (max-width: 820px){ .hm-detail-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function PriceRow({ label, value, big, last }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: big ? "0" : "8px 0", borderBottom: last || big ? "none" : `1px solid ${C.lineSoft}` }}>
      <span style={{ fontSize: big ? 12.5 : 13, color: C.muted }}>{label}</span>
      <span style={{ fontFamily: FONT_DISPLAY, fontSize: big ? 24 : 14, fontWeight: 700, color: big ? C.green : C.navy }}>{value}</span>
    </div>
  );
}
