"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { P, PFONT, PRADIUS } from "@/lib/partnerTheme";
import { getPartnerContext } from "@/lib/partners";

// Global search in the partner top bar — jumps to a property, a document or
// a nav section. Mirrors the customer AccountShell's HeaderSearch pattern.
export default function PartnerHeaderSearch({ sections = [] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [ctx, setCtx] = useState(null);
  const boxRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const loadCtx = () => { if (ctx === null) getPartnerContext().then(setCtx).catch(() => setCtx({ properties: [], documents: [] })); };

  const ql = q.trim().toLowerCase();
  const sectionHits = ql ? sections.filter((s) => s.label.toLowerCase().includes(ql)).slice(0, 4) : [];
  const propertyHits = ql && ctx ? (ctx.properties || []).filter((p) => `${p.name} ${p.town || ""} ${p.county || ""} ${p.occupier || ""}`.toLowerCase().includes(ql)).slice(0, 6) : [];
  const docHits = ql && ctx ? (ctx.documents || []).filter((d) => `${d.title} ${d.category || ""}`.toLowerCase().includes(ql)).slice(0, 4) : [];
  const hasResults = sectionHits.length || propertyHits.length || docHits.length;

  const go = (href) => { setQ(""); setOpen(false); router.push(href); };
  const onSubmit = (e) => {
    e.preventDefault();
    if (propertyHits[0]) go(`/partner/portfolio/${propertyHits[0].id}`);
    else if (sectionHits[0]) go(sectionHits[0].href);
    else if (docHits[0]) go("/partner/documents");
    else if (ql) go("/partner/portfolio");
  };

  return (
    <form onSubmit={onSubmit} ref={boxRef} style={{ position: "relative", flex: 1, maxWidth: 440 }} role="search">
      <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.09)", border: `1px solid ${P.lineDark}`, borderRadius: 999, padding: "0 14px", height: 36 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={P.onDarkMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3-3" />
        </svg>
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => { setOpen(true); loadCtx(); }}
          onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); e.currentTarget.blur(); } }}
          placeholder="Search properties, documents, sections…"
          aria-label="Search"
          style={{ flex: 1, minWidth: 0, background: "none", border: "none", outline: "none", color: "#F3EFE7", fontSize: 13.5, fontFamily: PFONT }}
        />
        {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} style={{ background: "none", border: "none", color: P.onDarkMuted, cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 0 }}>×</button>}
      </div>

      {open && ql && (
        <div style={{ position: "absolute", top: 44, left: 0, right: 0, background: "#fff", border: `1px solid ${P.line}`, borderRadius: PRADIUS.md, boxShadow: "0 14px 40px rgba(11,30,56,0.22)", overflow: "hidden", zIndex: 50, maxHeight: 420, overflowY: "auto" }}>
          {!hasResults && <div style={{ padding: "12px 14px", fontSize: 13, color: P.muted }}>No matches for &ldquo;{q}&rdquo;.</div>}
          {propertyHits.length > 0 && (
            <Group title="Properties">
              {propertyHits.map((p) => (
                <ResultBtn key={p.id} onClick={() => go(`/partner/portfolio/${p.id}`)} title={p.name}
                  sub={`${p.town || ""}${p.county ? `, Co. ${p.county}` : ""}${p.occupier ? ` · ${p.occupier}` : ""}`} />
              ))}
            </Group>
          )}
          {docHits.length > 0 && (
            <Group title="Documents">
              {docHits.map((d) => (
                <ResultBtn key={d.id} onClick={() => go("/partner/documents")} title={d.title} sub={d.category || "Document"} />
              ))}
            </Group>
          )}
          {sectionHits.length > 0 && (
            <Group title="Sections">
              {sectionHits.map((s) => <ResultBtn key={s.href} onClick={() => go(s.href)} title={s.label} sub="Go to section" />)}
            </Group>
          )}
        </div>
      )}
    </form>
  );
}

function Group({ title, children }) {
  return (
    <div>
      <div style={{ padding: "9px 14px 4px", fontSize: 10.5, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: P.muted }}>{title}</div>
      {children}
    </div>
  );
}
function ResultBtn({ title, sub, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ width: "100%", textAlign: "left", background: "none", border: "none", borderBottom: `1px solid ${P.lineSoft}`, padding: "9px 14px", cursor: "pointer", fontFamily: PFONT }}>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: P.ink }}>{title}</div>
      {sub && <div style={{ fontSize: 12, color: P.muted }}>{sub}</div>}
    </button>
  );
}
