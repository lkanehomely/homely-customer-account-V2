"use client";

import { useEffect, useRef, useState } from "react";
import { H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";
import { ADVISOR, SUGGESTIONS, getThread, sendMessage, appendAdvisorReply, autoReplyFor, markRead } from "@/lib/data/messages";

function dayLabel(iso) {
  const d = new Date(iso);
  const today = new Date();
  const y = new Date(); y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" });
}
const time = (iso) => new Date(iso).toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" });

export default function MessagesPage() {
  const [thread, setThread] = useState([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const scroller = useRef(null);

  useEffect(() => { setThread(getThread()); markRead(); }, []);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [thread, typing]);

  const send = (text) => {
    const msg = (text ?? draft).trim();
    if (!msg) return;
    setThread(sendMessage(msg));
    setDraft("");
    setTyping(true);
    setTimeout(() => {
      setThread(appendAdvisorReply(autoReplyFor(msg)));
      setTyping(false);
    }, 1600);
  };

  let lastDay = null;

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", animation: "hm-fade-up .4s ease both", display: "flex", flexDirection: "column", height: "calc(100vh - 150px)", minHeight: 480 }}>
      <Eyebrow>Messages</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4, marginBottom: 14 }}>Messages</H>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, overflow: "hidden" }}>
        {/* Advisor header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderBottom: `1px solid ${C.lineSoft}` }}>
          <div style={{ position: "relative" }}>
            <div style={{ width: 42, height: 42, borderRadius: 999, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontWeight: 600 }}>{ADVISOR.initials}</div>
            <span style={{ position: "absolute", bottom: 0, right: 0, width: 11, height: 11, borderRadius: 999, background: "#3ECf8e", border: "2px solid #fff" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, color: C.ink }}>{ADVISOR.name}</div>
            <div style={{ fontSize: 12.5, color: C.muted }}>{ADVISOR.role} · {ADVISOR.availability}</div>
          </div>
        </div>

        {/* Thread */}
        <div ref={scroller} style={{ flex: 1, overflowY: "auto", padding: 18, background: C.paper, display: "flex", flexDirection: "column", gap: 4 }}>
          {thread.map((m, i) => {
            const mine = m.from === "customer";
            const day = dayLabel(m.at);
            const showDay = day !== lastDay;
            lastDay = day;
            return (
              <div key={i}>
                {showDay && (
                  <div style={{ textAlign: "center", margin: "12px 0 10px" }}>
                    <span style={{ fontSize: 11, color: C.muted, background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: 999, padding: "3px 10px" }}>{day}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", marginBottom: 8 }}>
                  <div style={{ maxWidth: "78%" }}>
                    <div style={{ background: mine ? C.green : C.surface, color: mine ? "#fff" : C.ink, border: mine ? "none" : `1px solid ${C.lineSoft}`, borderRadius: 16, borderBottomRightRadius: mine ? 4 : 16, borderBottomLeftRadius: mine ? 16 : 4, padding: "10px 14px", fontSize: 13.5, lineHeight: 1.5 }}>{m.text}</div>
                    <div style={{ fontSize: 10.5, color: C.muted, marginTop: 3, textAlign: mine ? "right" : "left" }}>{time(m.at)}</div>
                  </div>
                </div>
              </div>
            );
          })}
          {typing && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: 16, padding: "12px 16px", display: "flex", gap: 4 }}>
                {[0, 1, 2].map((d) => (
                  <span key={d} style={{ width: 6, height: 6, borderRadius: 999, background: C.muted, animation: `hm-typing 1.2s ${d * 0.18}s infinite` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Suggestions + composer */}
        <div style={{ borderTop: `1px solid ${C.lineSoft}`, background: C.surface }}>
          <div style={{ display: "flex", gap: 8, padding: "12px 14px 0", flexWrap: "wrap" }}>
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => setDraft(s)}
                style={{ border: `1px solid ${C.line}`, background: "#fff", color: C.body, borderRadius: RADIUS.pill, padding: "5px 12px", fontSize: 12, fontFamily: FONT, cursor: "pointer" }}>{s}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, padding: 14, alignItems: "center" }}>
            <button type="button" aria-label="Attach a file" title="Attach a file" style={{ width: 38, height: 38, borderRadius: 999, border: `1px solid ${C.line}`, background: "#fff", cursor: "pointer", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.4 11.05 12.25 20.2a5 5 0 0 1-7.07-7.07l9.19-9.19a3 3 0 0 1 4.24 4.24l-9.2 9.19a1 1 0 0 1-1.41-1.41l8.49-8.49"/></svg>
            </button>
            <input
              value={draft}
              aria-label="Write a message to your advisor"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Write a message to your advisor…"
              style={{ flex: 1, padding: "11px 14px", borderRadius: RADIUS.pill, border: `1px solid ${C.line}`, fontFamily: FONT, fontSize: 13.5, color: C.ink, background: C.paper }}
            />
            <button type="button" onClick={() => send()} disabled={!draft.trim()} aria-label="Send"
              style={{ width: 40, height: 40, borderRadius: 999, border: "none", background: draft.trim() ? C.green : C.line, color: "#fff", cursor: draft.trim() ? "pointer" : "not-allowed", display: "grid", placeItems: "center", flexShrink: 0 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
            </button>
          </div>
        </div>
      </div>
      {DEMO_MODE && <Muted size={11} style={{ marginTop: 10 }}>Demo — replies are simulated. Real messages route to your advisor through the CRM (backend seam).</Muted>}
    </div>
  );
}
