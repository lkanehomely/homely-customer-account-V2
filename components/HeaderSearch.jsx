"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { C, FONT, RADIUS } from "@/lib/theme";
import { getHomes } from "@/lib/homes";

// Global search in the account top bar — jumps to a section or an available home.
export default function HeaderSearch({ sections = [] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [homes, setHomes] = useState(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const loadHomes = () => { if (homes === null) getHomes().then((h) => setHomes(h || [])).catch(() => setHomes([])); };

  const ql = q.trim().toLowerCase();
  const sectionHits = ql ? sections.filter((s) => s.label.toLowerCase().includes(ql)).slice(0, 4) : [];
  const homeHits = ql && homes ? homes.filter((h) => `${h.name} ${h.town || ""} ${h.county || ""}`.toLowerCase().includes(ql)).slice(0, 6) : [];
  const hasResults = sectionHits.length || homeHits.length;

  const go = (href) => { setQ(""); setOpen(false); router.push(href); };
  const onSubmit = (e) => {
    e.preventDefault();
    if (homeHits[0]) go(`/account/homes/${homeHits[0].id}`);
    else if (sectionHits[0]) go(sectionHits[0].href);
    else if (ql) go("/account/homes");
  };

  return (
    <form onSubmit={onSubmit} ref={boxRef} style={{ position: "relative", flex: 1, maxWidth: 440 }} role="search">
      <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.16)", borderRadius: 8, padding: "0 11px", height: 36 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#CFE0D5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" /></svg>
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => { setOpen(true); loadHomes(); }}
          onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); e.currentTarget.blur(); } }}
          placeholder="Search homes and sections…"
          aria-label="Search"
          style={{ flex: 1, minWidth: 0, background: "none", border: "none", outline: "none", color: "#F5F1E6", fontSize: 13.5, fontFamily: FONT }}
        />
        {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} style={{ background: "none", border: "none", color: "#CFE0D5", cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 0 }}>×</button>}
      </div>

      {open && ql && (
        <div style={{ position: "absolute", top: 42, left: 0, right: 0, background: "#fff", border: `1px solid ${C.line}`, borderRadius: RADIUS.md, boxShadow: "0 10px 30px rgba(22,58,43,0.18)", overflow: "hidden", zIndex: 50, maxHeight: 360, overflowY: "auto" }}>
          {!hasResults && <div style={{ padding: "12px 14px", fontSize: 13, color: C.muted }}>No matches for “{q}”.</div>}
          {sectionHits.length > 0 && (
            <Group title="Sections">{sectionHits.map((s) => <ResultBtn key={s.href} onClick={() => go(s.href)} title={s.label} sub="Go to section" />)}</Group>
          )}
          {homeHits.length > 0 && (
            <Group title="Homes">{homeHits.map((h) => <ResultBtn key={h.id} onClick={() => go(`/account/homes/${h.id}`)} title={h.name} sub={h.town || h.county} />)}</Group>
          )}
        </div>
      )}
    </form>
  );
}

function Group({ title, children }) {
  return (
    <div>
      <div style={{ padding: "9px 14px 4px", fontSize: 10.5, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: C.muted }}>{title}</div>
      {children}
    </div>
  );
}
function ResultBtn({ title, sub, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ width: "100%", textAlign: "left", background: "none", border: "none", borderBottom: `1px solid ${C.lineSoft}`, padding: "9px 14px", cursor: "pointer", fontFamily: FONT }}>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: C.ink }}>{title}</div>
      {sub && <div style={{ fontSize: 12, color: C.muted }}>{sub}</div>}
    </button>
  );
}
