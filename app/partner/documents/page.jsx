"use client";

import { useEffect, useMemo, useState } from "react";
import { P, PFONT, PRADIUS } from "@/lib/partnerTheme";
import { Card, H, Eyebrow, Muted, Tabs, EmptyState, DownloadButton, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, DOC_CATEGORIES } from "@/lib/partners";

// Partner data-room: tabbed by category, with a search bar that filters
// across ALL categories by document title OR the property name it's attached
// to. When a search is active we hide the tabs and render matches grouped by
// category so the partner can see hits across their whole data room.

export default function PartnerDocuments() {
  const [ctx, setCtx] = useState(null);
  const [tab, setTab] = useState(DOC_CATEGORIES[0]);
  const [q, setQ] = useState("");
  useEffect(() => { getPartnerContext().then(setCtx); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const docs = ctx.documents || [];
  const propName = (pid) => (pid ? ctx.properties.find((p) => p.id === pid)?.name || "Property" : "Portfolio-wide");
  const query = q.trim().toLowerCase();
  const match = (d) => {
    if (!query) return true;
    return (
      d.title.toLowerCase().includes(query) ||
      (d.category || "").toLowerCase().includes(query) ||
      propName(d.propertyId).toLowerCase().includes(query)
    );
  };

  const tabs = DOC_CATEGORIES.map((c) => ({ id: c, label: c, count: docs.filter((d) => d.category === c).length }));
  const inTab = docs.filter((d) => d.category === tab && match(d)).sort((a, b) => (a.date < b.date ? 1 : -1));
  const allMatches = query
    ? DOC_CATEGORIES.map((c) => ({ category: c, docs: docs.filter((d) => d.category === c && match(d)).sort((a, b) => (a.date < b.date ? 1 : -1)) })).filter((g) => g.docs.length)
    : null;

  return (
    <div>
      <Eyebrow>Data room</Eyebrow>
      <H size={30} as="h1" style={{ margin: "8px 0 6px" }}>Reports &amp; documents</H>
      <Muted style={{ marginBottom: 20 }}>Your agreements, BER certs, valuations and reports — also available on each property.</Muted>

      {/* Search */}
      <div style={{ marginBottom: 16, display: "flex", gap: 10, alignItems: "center", background: P.surface, border: `1px solid ${P.line}`, borderRadius: 999, padding: "6px 14px", maxWidth: 440 }}>
        <IconSearch />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search by document, category or property name"
          aria-label="Search documents"
          style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontFamily: PFONT, fontSize: 13.5, color: P.ink, padding: "6px 0" }} />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search"
            style={{ background: "none", border: "none", color: P.muted, cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 2 }}>×</button>
        )}
      </div>

      {query ? (
        <SearchResults groups={allMatches} propName={propName} />
      ) : (
        <>
          <Tabs tabs={tabs} active={tab} onChange={setTab} />
          {inTab.length === 0 ? (
            <EmptyState title={`No ${tab.toLowerCase()} yet`} message="Documents in this category will appear here as the Homely team shares them." />
          ) : (
            <DocList docs={inTab} propName={propName} />
          )}
        </>
      )}
    </div>
  );
}

function SearchResults({ groups, propName }) {
  if (!groups || groups.length === 0) {
    return <EmptyState title="No documents match that search" message="Try a different document title, category or property name." />;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {groups.map((g) => (
        <div key={g.category}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: P.muted, marginBottom: 8 }}>{g.category} · {g.docs.length}</div>
          <DocList docs={g.docs} propName={propName} />
        </div>
      ))}
    </div>
  );
}

function DocList({ docs, propName }) {
  return (
    <Card pad={0} style={{ overflow: "hidden" }}>
      {docs.map((d, i) => (
        <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 18px", borderTop: i ? `1px solid ${P.lineSoft}` : "none" }}>
          <div style={{ width: 40, height: 40, borderRadius: PRADIUS.sm, background: P.greenTint, color: P.greenDeep, display: "grid", placeItems: "center", flexShrink: 0, fontSize: 11, fontWeight: 700 }}>PDF</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: P.ink }}>{d.title}</div>
            <div style={{ fontSize: 11.5, color: P.muted, marginTop: 2 }}>{propName(d.propertyId)} · {fmtDate(d.date)} · {d.size}</div>
          </div>
          <DownloadButton path={d.storagePath} />
        </div>
      ))}
    </Card>
  );
}

function IconSearch() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={P.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>
    </svg>
  );
}
