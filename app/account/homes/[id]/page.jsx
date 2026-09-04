"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, Button, Pill, H, Muted, Eyebrow, euro } from "@/components/ui/kit";
import Modal from "@/components/Modal";
import { C, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";
import { getHome, STATUS_LABEL } from "@/lib/data/homes";
import { planForHome, allInMonthly, upfrontPayment } from "@/lib/data/affordability";
import { isSaved, toggleSaved, markViewed, getViewed } from "@/lib/data/savedHomes";
import { requestViewing } from "@/lib/data/scheduling";
import { hasApplied, applyForHome, APPLICATION_STATUS_LABEL } from "@/lib/data/applications";
import { documentsComplete, documentsProgress } from "@/lib/data/documents";

const STATUS_TONE = { available: "ok", "coming-soon": "neutral", reserved: "navy", sold: "muted" };

export default function HomeDetailPage() {
  const { id } = useParams();
  const [home, setHome] = useState(null);
  const [saved, setSaved] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [justBooked, setJustBooked] = useState(false);
  const [applied, setApplied] = useState(false);
  const [gate, setGate] = useState(false); // "finish your documents" popup

  useEffect(() => {
    getHome(id).then((h) => {
      if (!h) return;
      setHome(h);
      markViewed(h.id);
      setSaved(isSaved(h.id));
      setViewing(!!getViewed()[h.id]?.viewingBooked);
      setApplied(hasApplied(h.id));
    });
  }, [id]);

  if (!home) {
    return <div style={{ maxWidth: 900, margin: "0 auto" }}><Muted>Loading…</Muted></div>;
  }

  const canView = home.status === "available" || home.status === "reserved";
  const plan = planForHome(home);
  const upfront = upfrontPayment(home.price);
  const allIn = allInMonthly(home.monthly);

  const heart = () => { const v = toggleSaved(home.id); setSaved(v); };
  const book = async () => { await requestViewing(home.id); setViewing(true); setJustBooked(true); };
  const apply = async () => {
    // Gate: documents must be complete before applying (viewings are not gated).
    if (!documentsComplete()) { setGate(true); return; }
    await applyForHome(home.id);
    setApplied(true);
  };

  return (
    <div style={{ maxWidth: 920, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Link href="/account/homes" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: C.muted, fontSize: 13, textDecoration: "none", marginBottom: 14 }}>← All homes</Link>

      {/* Photo */}
      <div style={{ position: "relative", borderRadius: RADIUS.xl, overflow: "hidden", boxShadow: SHADOW.card, marginBottom: 18 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={home.photo} alt={home.name} style={{ width: "100%", height: 340, objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", top: 14, left: 14, display: "flex", gap: 6 }}>
          <Pill tone={STATUS_TONE[home.status]}>{STATUS_LABEL[home.status]}</Pill>
          {home.status === "available" && home.note && <Pill tone="gold">{home.note}</Pill>}
        </div>
        <button type="button" aria-label={saved ? "Remove from saved" : "Save home"} onClick={heart}
          style={{ position: "absolute", top: 12, right: 12, width: 38, height: 38, borderRadius: 999, border: "none", background: "rgba(255,255,255,0.92)", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.14)" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? C.coral : "none"} stroke={saved ? C.coral : C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.5-9.2-8.5C1.3 8.5 3 5.5 6 5.5c1.9 0 3.2 1.2 4 2.3.8-1.1 2.1-2.3 4-2.3 3 0 4.7 3 3.2 6C19 15.5 12 20 12 20z"/></svg>
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20 }} className="hm-detail-grid">
        {/* Left: details */}
        <div>
          <H size={26}>{home.name}</H>
          <Muted size={14} style={{ marginTop: 4, marginBottom: 14 }}>{home.town}</Muted>
          <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
            <Spec label={home.beds} />
            <Spec label={`${home.baths} bath`} />
            <Spec label={`${home.sizeSqm} m²`} />
            <Spec label={`BER ${home.ber || "A2"}`} />
          </div>
          <Muted size={14} style={{ lineHeight: 1.6 }}>{home.blurb}</Muted>

          <div style={{ marginTop: 20 }}>
            <Eyebrow>Propose a change</Eyebrow>
            <Muted size={13} style={{ marginTop: 6 }}>
              Not quite right? You can also propose a home you've found and we'll assess it for the programme.
            </Muted>
          </div>
        </div>

        {/* Right: pricing + actions */}
        <div>
          <Card>
            <div style={{ fontSize: 11.5, color: C.muted }}>{home.status === "coming-soon" ? (home.note || "Coming soon") : "From (indicative)"}</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 30, fontWeight: 700, color: C.green, letterSpacing: "-0.02em" }}>{euro(home.monthly)}<span style={{ fontSize: 14, fontWeight: 500, color: C.muted }}>/mo</span></div>
            <Muted size={12} style={{ marginTop: 2, marginBottom: 14 }}>≈ {euro(allIn)}/mo all-in · {euro(upfront)} upfront (2.5%)</Muted>

            {canView ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {/* Apply — gated on documents complete */}
                {applied ? (
                  <div style={{ textAlign: "center", background: C.greenTint, borderRadius: RADIUS.md, padding: "10px 12px" }}>
                    <Pill tone="ok">✓ Applied · {APPLICATION_STATUS_LABEL["under-review"]}</Pill>
                    <Muted size={11.5} style={{ marginTop: 6 }}>Our team is reviewing you for this home.</Muted>
                  </div>
                ) : (
                  <Button variant="primary" full onClick={apply}>Apply for this home</Button>
                )}

                {/* Book a viewing — never gated */}
                {viewing ? (
                  <div style={{ textAlign: "center" }}><Pill tone="ok">{justBooked ? "🎉 Viewing booked — we'll confirm" : "✓ Viewing booked"}</Pill></div>
                ) : (
                  <Button variant="ghost" full onClick={book}>Book a viewing</Button>
                )}
                <Button variant="ghost" full href={`/account/calculator?home=${home.id}`}>See your plan →</Button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Button variant="primary" full>Join the waitlist</Button>
                <Button variant="ghost" full href={`/account/calculator?home=${home.id}`}>See your plan →</Button>
              </div>
            )}

            <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.lineSoft}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 700, color: C.coralInk }}>{euro(plan.valueBuilt)}</span>
                <span style={{ fontSize: 12.5, color: C.body }}>you'd build towards owning</span>
              </div>
              <Muted size={11.5} style={{ marginTop: 2 }}>Over {plan.termYears} years · indicative</Muted>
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
        assess you properly. You've got <strong>{documentsProgress().done} of {documentsProgress().total}</strong> in
        so far. You can still book a viewing in the meantime.
      </Modal>

      <style>{`@media (max-width: 760px){ .hm-detail-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Spec({ label }) {
  return <span style={{ padding: "6px 12px", borderRadius: RADIUS.pill, background: C.greenTint, color: C.greenDark, fontSize: 12.5, fontWeight: 600 }}>{label}</span>;
}
