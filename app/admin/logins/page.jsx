"use client";

// Back-office: login history. Every sign-in to the customer, partner and staff
// portals, newest first (from public.login_events, written by /api/track-login).
// Staff-only via RLS and the /admin middleware gate.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Pill } from "@/components/ui/kit";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { getLoginEvents } from "@/lib/admin";

const ROLE_TONE = { customer: "green", partner: "navy", staff: "muted" };
const METHOD_LABEL = { password: "Password", signup: "New account", link: "Magic link", session: "Existing session" };

const when = (iso) => {
  const d = new Date(iso);
  const s = (Date.now() - d.getTime()) / 1000;
  const rel = s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`;
  return `${d.toLocaleString("en-IE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${rel}`;
};

export default function AdminLogins() {
  const [state, setState] = useState({ rows: [], error: null, loading: true });
  const [q, setQ] = useState("");
  const [role, setRole] = useState("all");

  useEffect(() => {
    getLoginEvents(300).then((r) => setState({ ...r, loading: false }));
  }, []);

  const rows = useMemo(() => state.rows.filter((r) => {
    if (role !== "all" && r.role !== role) return false;
    if (q && !(`${r.name} ${r.email}`.toLowerCase().includes(q.toLowerCase()))) return false;
    return true;
  }), [state.rows, q, role]);

  const today = state.rows.filter((r) => Date.now() - new Date(r.created_at).getTime() < 86400000).length;
  const people = new Set(state.rows.map((r) => r.user_id)).size;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: C.green }}>Activity</div>
          <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: C.navy, margin: "4px 0 0" }}>Login history</h1>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: C.muted }}>Every sign-in to the portals, newest first. Each one is also posted to Slack as it happens.</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 18 }}>
        {[["Last 24h", today], ["People", people], ["Shown", rows.length]].map(([label, n]) => (
          <div key={label} style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.md, padding: "12px 14px" }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.navy }}>{n}</div>
            <div style={{ fontSize: 12, color: C.muted }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email…"
          style={{ flex: 1, minWidth: 220, padding: "9px 13px", borderRadius: RADIUS.md, border: "1px solid #DDDEDF", fontFamily: FONT, fontSize: 13.5, background: "#fff" }} />
        {["all", "customer", "partner", "staff"].map((r) => (
          <button key={r} type="button" onClick={() => setRole(r)}
            style={{ background: role === r ? C.green : "none", color: role === r ? "#fff" : C.body, border: `1px solid ${role === r ? C.green : "#DDDEDF"}`, borderRadius: RADIUS.pill, padding: "8px 12px", fontSize: 12.5, cursor: "pointer", fontFamily: FONT, textTransform: "capitalize" }}>
            {r === "all" ? "All" : r}
          </button>
        ))}
      </div>

      {state.error && (
        <div style={{ background: C.dangerTint, border: "1px solid #F0C3BC", color: C.danger, borderRadius: RADIUS.md, padding: "10px 14px", fontSize: 13, marginBottom: 14 }}>
          Login history isn&apos;t available yet: {state.error}. Run <code>supabase/migrations/0030_login_events.sql</code> in the Supabase SQL editor.
        </div>
      )}

      <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg }}>
        <div style={{ minWidth: 760 }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1.1fr 1.8fr 1.6fr", gap: 12, padding: "12px 16px", borderBottom: "1px solid #EDEEEF", fontSize: 11, fontWeight: 700, color: C.muted }}>
            <span>Who</span><span>Portal</span><span>Method</span><span>Device · IP</span><span>When</span>
          </div>
          {rows.map((r) => (
            <div key={r.id} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1.1fr 1.8fr 1.6fr", gap: 12, padding: "12px 16px", borderBottom: "1px solid #F1F2F3", alignItems: "center" }}>
              <div>
                {r.role === "customer"
                  ? <Link href={`/admin/${r.user_id}`} style={{ fontWeight: 600, fontSize: 14, color: C.navy, textDecoration: "none" }}>{r.name}</Link>
                  : <span style={{ fontWeight: 600, fontSize: 14, color: C.navy }}>{r.name}</span>}
                <div style={{ fontSize: 12, color: C.muted }}>{r.email}</div>
              </div>
              <span><Pill tone={ROLE_TONE[r.role] || "muted"}>{r.role}</Pill></span>
              <span style={{ fontSize: 13, color: C.body }}>{METHOD_LABEL[r.method] || r.method}</span>
              <span style={{ fontSize: 12.5, color: C.muted }} title={r.user_agent || ""}>{r.device}{r.ip ? ` · ${r.ip}` : ""}</span>
              <span style={{ fontSize: 12.5, color: C.muted }}>{when(r.created_at)}</span>
            </div>
          ))}
          {!state.loading && rows.length === 0 && !state.error && (
            <div style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13.5 }}>No logins recorded yet.</div>
          )}
          {state.loading && <div style={{ padding: 24, textAlign: "center", color: C.muted, fontSize: 13.5 }}>Loading…</div>}
        </div>
      </div>
    </div>
  );
}
