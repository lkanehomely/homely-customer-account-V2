"use client";

import { useEffect, useRef, useState } from "react";
import { Card, Button, Pill, H, Muted } from "@/components/ui/kit";
import { C, FONT, RADIUS } from "@/lib/theme";
import {
  SECTIONS,
  BUSINESS_SECTION,
  CONSENTS,
  STATUS_META,
  TOTAL_ITEMS,
  getDocStatus,
} from "@/lib/data/documents";

export default function DocumentsPage() {
  const [docs, setDocs] = useState(null);
  const [employment, setEmployment] = useState(null); // "paye" | "business"
  const [consents, setConsents] = useState([false, false, false]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    getDocStatus().then(setDocs);
  }, []);

  if (!docs) return null;

  const setStatus = (id, status) => setDocs((d) => ({ ...d, [id]: status }));

  // ── UPLOAD SIM ── replace with real signed-upload flow on the backend seam.
  const upload = (id) => {
    setStatus(id, "uploading");
    setTimeout(() => setStatus(id, "review"), 1300);
  };

  const accepted = Object.values(docs).filter((s) => s === "accepted").length;
  const pct = Math.round((accepted / TOTAL_ITEMS) * 100);

  const sections = [...SECTIONS];
  if (employment === "business") sections.push(BUSINESS_SECTION);

  const allConsented = consents.every(Boolean);

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <H size={24}>Your documents</H>
      <Muted size={14} style={{ marginTop: 4, marginBottom: 18 }}>
        Upload each item once. We check them as they come in — you'll see the status update here.
      </Muted>

      {/* Progress */}
      <Card style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <span style={{ fontWeight: 600, color: C.navy }}>{accepted} of {TOTAL_ITEMS} accepted</span>
          <span style={{ color: C.muted, fontSize: 13 }}>{pct}%</span>
        </div>
        <div style={{ height: 8, background: C.line, borderRadius: 999, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: C.green, transition: "width .4s ease" }} />
        </div>
      </Card>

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
                  <div key={item.id} style={{ padding: 16, borderBottom: i < sec.items.length - 1 ? `1px solid ${C.line}` : "none" }}>
                    <div style={{ fontSize: 14, color: C.ink, fontWeight: 500, marginBottom: 10 }}>{item.name}</div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {item.options.map((o) => (
                        <button
                          key={o.v}
                          type="button"
                          onClick={() => setEmployment(o.v)}
                          style={{
                            padding: "9px 14px", borderRadius: RADIUS.pill, cursor: "pointer", fontFamily: FONT, fontSize: 13,
                            border: `1px solid ${employment === o.v ? C.green : C.line}`,
                            background: employment === o.v ? C.green : "#fff",
                            color: employment === o.v ? "#fff" : C.body, fontWeight: 500,
                          }}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }
              return (
                <DocRow
                  key={item.id}
                  item={item}
                  status={docs[item.id]}
                  onUpload={() => upload(item.id)}
                  last={i === sec.items.length - 1}
                />
              );
            })}
          </Card>
        </div>
      ))}

      {/* Consent + submit */}
      <Card style={{ marginTop: 8 }}>
        <H size={16}>Consent & submit</H>
        <Muted size={13} style={{ marginTop: 3, marginBottom: 14 }}>
          Please confirm the following before submitting your application.
        </Muted>
        {CONSENTS.map((text, i) => (
          <label key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 12, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={consents[i]}
              onChange={() => setConsents((c) => c.map((v, j) => (j === i ? !v : v)))}
              style={{ marginTop: 3, width: 16, height: 16, accentColor: C.green, flexShrink: 0 }}
            />
            <span style={{ fontSize: 12.5, color: C.body, lineHeight: 1.5 }}>{text}</span>
          </label>
        ))}
        <div style={{ marginTop: 8 }}>
          {submitted ? (
            <Pill tone="ok">✓ Submitted — we'll be in touch</Pill>
          ) : (
            <Button variant="primary" disabled={!allConsented} onClick={() => setSubmitted(true)}>
              Sign and submit
            </Button>
          )}
          {!allConsented && !submitted && (
            <Muted size={11.5} style={{ marginTop: 8 }}>
              Tick all three to submit. (Demo — a real signature needs an audit trail; review with your legal advisor.)
            </Muted>
          )}
        </div>
      </Card>
    </div>
  );
}

function DocRow({ item, status, onUpload, last }) {
  const inputRef = useRef(null);
  const meta = STATUS_META[status] || STATUS_META.needed;
  const isPending = item.kind === "pending";
  const busy = status === "uploading";

  return (
    <div style={{ padding: 16, borderBottom: last ? "none" : `1px solid ${C.line}`, display: "flex", gap: 14, alignItems: "flex-start" }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: C.ink }}>{item.name}</span>
          {item.kind === "multi" && <Pill tone="muted">Several files</Pill>}
          {item.template && <Pill tone="navy">Template</Pill>}
        </div>
        {item.hint && <Muted size={12.5} style={{ marginTop: 3 }}>{item.hint}</Muted>}
        {item.lead && (
          <div style={{ marginTop: 8, fontSize: 12, color: C.warn, background: C.warnTint, padding: "7px 10px", borderRadius: RADIUS.sm }}>
            {item.lead}
          </div>
        )}
        {item.template && (
          <button type="button" style={{ marginTop: 8, background: "none", border: "none", color: C.green, fontSize: 12.5, fontWeight: 600, cursor: "pointer", padding: 0, fontFamily: FONT }}>
            ↓ Download template
          </button>
        )}
      </div>

      <div style={{ flexShrink: 0, textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
        <Pill tone={meta.tone}>{busy ? "Sending…" : meta.label}</Pill>
        {!isPending && status !== "accepted" && status !== "review" && (
          <>
            <input ref={inputRef} type="file" hidden onChange={onUpload} />
            <Button size="sm" variant={status === "rejected" ? "primary" : "subtle"} onClick={() => (inputRef.current ? inputRef.current.click() : onUpload())} disabled={busy}>
              {status === "rejected" ? "Redo" : item.kind === "multi" ? "Add files" : "Upload"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
