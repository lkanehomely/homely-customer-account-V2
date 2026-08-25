"use client";

import { useEffect, useState } from "react";
import { Card, Button, H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT, RADIUS } from "@/lib/theme";
import { getMessages } from "@/lib/data/messages";

export default function MessagesPage() {
  const [data, setData] = useState(null);
  const [draft, setDraft] = useState("");
  useEffect(() => { getMessages().then(setData); }, []);
  if (!data) return null;
  const { advisor, thread } = data;
  const time = (iso) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Messages</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4, marginBottom: 18 }}>Messages</H>

      <Card pad={0} style={{ overflow: "hidden" }}>
        {/* Advisor header */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 16, borderBottom: `1px solid ${C.lineSoft}`, background: C.greenTint }}>
          <div style={{ width: 40, height: 40, borderRadius: 999, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontWeight: 600 }}>{advisor.initials}</div>
          <div>
            <div style={{ fontWeight: 600, color: C.ink }}>{advisor.name}</div>
            <div style={{ fontSize: 12.5, color: C.muted }}>{advisor.role}</div>
          </div>
        </div>

        {/* Thread */}
        <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12, background: C.paper }}>
          {thread.map((m, i) => {
            const mine = m.from === "customer";
            return (
              <div key={i} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "78%" }}>
                  <div style={{ background: mine ? C.green : C.surface, color: mine ? "#fff" : C.ink, border: mine ? "none" : `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: "10px 14px", fontSize: 13.5, lineHeight: 1.5 }}>
                    {m.text}
                  </div>
                  <div style={{ fontSize: 10.5, color: C.muted, marginTop: 4, textAlign: mine ? "right" : "left" }}>{time(m.at)}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Composer (stub) */}
        <div style={{ display: "flex", gap: 10, padding: 14, borderTop: `1px solid ${C.lineSoft}`, background: C.surface }}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message to your advisor…"
            style={{ flex: 1, padding: "11px 14px", borderRadius: RADIUS.pill, border: `1px solid ${C.line}`, fontFamily: FONT, fontSize: 13.5, color: C.ink, background: C.paper }}
          />
          <Button variant="primary" size="sm" disabled={!draft.trim()} onClick={() => setDraft("")}>Send</Button>
        </div>
      </Card>
      <Muted size={11.5} style={{ marginTop: 12 }}>Demo — messages aren't delivered. Real messaging is a backend seam (lib/data/messages.js).</Muted>
    </div>
  );
}
