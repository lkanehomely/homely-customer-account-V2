"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Confetti, Count } from "@/components/fx";
import { Card, Button, Pill, H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { loadProfile, fullName } from "@/lib/profile";
import {
  SECTIONS,
  BUSINESS_SECTION,
  CONSENTS,
  STATUS_META,
  REQUIRED_ITEMS,
  REQUIRED_TOTAL,
  loadDocStatus,
  persistDocStatus,
  uploadDocument,
} from "@/lib/documents";
import { getTenantAgreements, getAgreementUrl } from "@/lib/agreements";

export default function DocumentsPage() {
  const [docs, setDocs] = useState(null);
  const [employment, setEmployment] = useState(null);
  const [consents, setConsents] = useState(() => CONSENTS.map(() => false));
  const [submitted, setSubmitted] = useState(false);
  const [celebrate, setCelebrate] = useState(0);

  const [profile, setProfile] = useState(null);
  const [agreements, setAgreements] = useState([]);
  useEffect(() => { loadDocStatus().then(setDocs); loadProfile().then(setProfile); getTenantAgreements().then(setAgreements); }, []);
  useEffect(() => { if (docs) persistDocStatus(docs); }, [docs]);
  if (!docs) return null;

  const setStatus = (id, status) => setDocs((d) => ({ ...d, [id]: status }));

  // Upload: needed/rejected → uploading → review. On the real backend the file
  // is stored and staff accept/reject it; the prototype auto-accepts to keep the
  // demo lively.
  const upload = async (id, file) => {
    if (SUPABASE_ENABLED && !file) return;
    setStatus(id, "uploading");
    try {
      const status = await uploadDocument(id, file);
      setStatus(id, status); // "review"
      if (!SUPABASE_ENABLED) {
        setTimeout(() => { setStatus(id, "accepted"); setCelebrate((c) => c + 1); }, 1300);
      }
    } catch (err) {
      setStatus(id, "rejected");
    }
  };

  // Counts are based on genuinely-required items only (conditional docs excluded).
  const accepted = REQUIRED_ITEMS.filter((i) => docs[i.id] === "accepted").length;
  const outstanding = REQUIRED_ITEMS.filter((i) => docs[i.id] === "needed" || docs[i.id] === "rejected").length;
  const pct = Math.round((accepted / REQUIRED_TOTAL) * 100);

  const sections = [...SECTIONS];
  if (employment === "business") sections.push(BUSINESS_SECTION);

  // The first still-to-do REQUIRED item, in section order — skips conditional
  // items so the nudge always points at something genuinely needed.
  const nextId = REQUIRED_ITEMS.find((i) => docs[i.id] === "needed" || docs[i.id] === "rejected")?.id;

  const allConsented = consents.every(Boolean);
  const nudge = outstanding === 0
    ? "Every document is in — you're application-ready! 🎉"
    : outstanding <= 3
      ? `Almost there — just ${outstanding} to go.`
      : `${accepted} accepted so far. Keep going — every upload moves you forward.`;

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Your application</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>Documents</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 18 }}>
        Upload each item once. We check them as they come in — watch your progress fill up.
      </Muted>

      {agreements.length > 0 && <AgreementsCard agreements={agreements} />}

      {/* Completion card */}
      <div style={{ position: "relative", overflow: "hidden", background: `linear-gradient(120deg, ${C.greenTint}, #FFF)`, border: `1px solid ${C.line}`, borderRadius: RADIUS.lg, padding: 20, marginBottom: 20 }}>
        <Confetti run={celebrate} />
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 10, gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 700, color: C.green, letterSpacing: "-0.02em" }}>
                <Count value={accepted} />
              </span>
              <span style={{ fontSize: 15, color: C.body }}>of {REQUIRED_TOTAL} documents accepted</span>
            </div>
            <Muted size={13} style={{ marginTop: 2 }}>{nudge}</Muted>
          </div>
          <span style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, color: C.green }}>{pct}%</span>
        </div>
        <div style={{ height: 10, background: "#fff", borderRadius: 999, overflow: "hidden", border: `1px solid ${C.line}` }}>
          <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${C.green}, ${C.greenMid})`, transition: "width .6s ease" }} />
        </div>
      </div>

      {/* Applicant details — shared with the account profile */}
      {profile && (
        <Card style={{ marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
            <div>
              <H size={16}>Your details</H>
              <Muted size={12.5} style={{ marginTop: 2 }}>Used on your application — kept in sync with your account.</Muted>
            </div>
            <Link href="/account/account" style={{ color: C.green, fontSize: 12.5, fontWeight: 600, textDecoration: "none", whiteSpace: "nowrap" }}>Edit in account →</Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px 20px" }}>
            <Detail label="Name" value={fullName(profile)} />
            <Detail label="Email" value={profile.email} />
            <Detail label="Phone" value={profile.phone || "—"} />
            <Detail label="Address" value={[profile.addressLine1, profile.addressCity, profile.addressCounty, profile.eircode].filter(Boolean).join(", ") || "—"} />
            {profile.coApplicant?.name && <Detail label="Co-applicant" value={profile.coApplicant.name} />}
          </div>
        </Card>
      )}

      {sections.map((sec) => (
        <div key={sec.id} style={{ marginBottom: 22 }}>
          <div style={{ marginBottom: 10 }}>
            <H size={16}>{sec.title}</H>
            {sec.blurb && <Muted size={13} style={{ marginTop: 3 }}>{sec.blurb}</Muted>}
          </div>
          <Card pad={0}>
            {sec.items.map((item, i) => {
              if (item.kind === "choice") {
                return (
                  <div key={item.id} style={{ padding: 16, borderBottom: i < sec.items.length - 1 ? `1px solid ${C.lineSoft}` : "none" }}>
                    <div style={{ fontSize: 14, color: C.ink, fontWeight: 500, marginBottom: 10 }}>{item.name}</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {item.options.map((o) => (
                        <button key={o.v} type="button" onClick={() => setEmployment(o.v)}
                          style={{ padding: "9px 14px", borderRadius: RADIUS.pill, cursor: "pointer", fontFamily: FONT, fontSize: 13,
                            border: `1px solid ${employment === o.v ? C.green : C.line}`, background: employment === o.v ? C.green : "#fff",
                            color: employment === o.v ? "#fff" : C.body, fontWeight: 500 }}>
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }
              return (
                <DocRow key={item.id} item={item} status={docs[item.id]} onUpload={(file) => upload(item.id, file)} isNext={item.id === nextId} optional={!!item.conditional} last={i === sec.items.length - 1} />
              );
            })}
          </Card>
        </div>
      ))}

      {/* Consent + submit */}
      <Card>
        <H size={16}>Consent & submit</H>
        <Muted size={13} style={{ marginTop: 3, marginBottom: 14 }}>Please confirm the following before submitting your application.</Muted>
        {CONSENTS.map((text, i) => (
          <label key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 12, cursor: "pointer" }}>
            <input type="checkbox" checked={consents[i]} onChange={() => setConsents((c) => c.map((v, j) => (j === i ? !v : v)))} style={{ marginTop: 3, width: 16, height: 16, accentColor: C.green, flexShrink: 0 }} />
            <span style={{ fontSize: 12.5, color: C.body, lineHeight: 1.5 }}>{text}</span>
          </label>
        ))}
        <div style={{ marginTop: 8 }}>
          {submitted ? (
            <Pill tone="ok">✓ Submitted — we'll be in touch</Pill>
          ) : (
            <Button variant="primary" disabled={!allConsented} onClick={() => setSubmitted(true)}>Sign and submit</Button>
          )}
          {!allConsented && !submitted && (
            <Muted size={11.5} style={{ marginTop: 8 }}>Tick all three to submit.{DEMO_MODE && " (Demo — a real signature needs an audit trail; review with your legal advisor.)"}</Muted>
          )}
        </div>
      </Card>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 13.5, color: C.ink }}>{value}</div>
    </div>
  );
}

function DocRow({ item, status, onUpload, isNext, optional, last }) {
  const inputRef = useRef(null);
  const meta = STATUS_META[status] || STATUS_META.needed;
  const isPending = item.kind === "pending";
  const accepted = status === "accepted";
  const showNext = isNext && !isPending;

  return (
    <div style={{ padding: 16, borderBottom: last ? "none" : `1px solid ${C.lineSoft}`, display: "flex", gap: 14, alignItems: "flex-start",
      background: showNext ? "rgba(224,154,160,0.06)" : "transparent", boxShadow: showNext ? `inset 3px 0 0 ${C.coral}` : "none" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: C.ink }}>{item.name}</span>
          {showNext && <Pill tone="coral">Do this next</Pill>}
          {optional && <Pill tone="muted">Only if it applies</Pill>}
          {item.kind === "multi" && <Pill tone="muted">Several files</Pill>}
          {item.template && <Pill tone="navy">Template</Pill>}
        </div>
        {item.hint && <Muted size={12.5} style={{ marginTop: 3 }}>{item.hint}</Muted>}
        {item.lead && <div style={{ marginTop: 8, fontSize: 12, color: C.warn, background: C.warnTint, padding: "7px 10px", borderRadius: RADIUS.sm }}>{item.lead}</div>}
        {item.template && (
          <button type="button" style={{ marginTop: 8, background: "none", border: "none", color: C.green, fontSize: 12.5, fontWeight: 600, cursor: "pointer", padding: 0, fontFamily: FONT }}>↓ Download template</button>
        )}
      </div>

      <div style={{ flexShrink: 0, textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
        <span style={{ animation: accepted ? "hm-pop .4s ease both" : "none" }}>
          <Pill tone={meta.tone}>{status === "uploading" ? "Sending…" : status === "review" ? "Checking…" : meta.label}</Pill>
        </span>
        {!isPending && !accepted && status !== "review" && status !== "uploading" && (
          <>
            <input ref={inputRef} type="file" hidden onChange={(e) => onUpload(e.target.files?.[0])} />
            <Button size="sm" variant={status === "rejected" ? "primary" : "subtle"} onClick={() => inputRef.current?.click()}>
              {status === "rejected" ? "Redo" : item.kind === "multi" ? "Add files" : "Upload"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

// Executed agreements Homely shares with the occupier (tenancy, purchase option).
function AgreementsCard({ agreements }) {
  return (
    <Card style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
        <div>
          <Eyebrow>From Homely</Eyebrow>
          <H size={18} style={{ marginTop: 4 }}>Your agreements</H>
        </div>
        <Link href="/account/payments" style={{ fontSize: 13, color: C.green, fontWeight: 600, textDecoration: "none" }}>Payment evidence →</Link>
      </div>
      {agreements.map((a, i) => <AgreementRow key={a.id} a={a} first={i === 0} />)}
    </Card>
  );
}

function AgreementRow({ a, first }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const open = async () => {
    setErr(false); setBusy(true);
    try { const url = await getAgreementUrl(a.storagePath); if (url) window.open(url, "_blank", "noopener"); else setErr(true); }
    finally { setBusy(false); }
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderTop: first ? "none" : `1px solid ${C.lineSoft}` }}>
      <div style={{ width: 32, height: 32, borderRadius: 8, background: C.greenTint, color: C.green, display: "grid", placeItems: "center", flexShrink: 0, fontSize: 10.5, fontWeight: 700 }}>PDF</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: C.ink }}>{a.title}</div>
        <div style={{ fontSize: 11.5, color: C.muted }}>{a.category}{a.size ? ` · ${a.size}` : ""}</div>
      </div>
      <button type="button" onClick={open} disabled={busy}
        style={{ border: `1px solid ${C.line}`, background: "#fff", color: err ? C.muted : C.ink, fontSize: 12.5, fontWeight: 600, padding: "7px 16px", borderRadius: 999, cursor: busy ? "default" : "pointer", fontFamily: FONT }}>
        {busy ? "…" : err ? "Unavailable" : "Download"}
      </button>
    </div>
  );
}
