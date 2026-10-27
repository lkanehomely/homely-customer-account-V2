"use client";

import { useEffect, useMemo, useState } from "react";
import { P, PFONT, PRADIUS } from "@/lib/partnerTheme";
import { Card, H, Eyebrow, Muted, Tabs, EmptyState, DownloadButton, Button, fmtDate } from "@/components/partner/kit";
import { getPartnerContext, uploadOwnDocument, DOC_CATEGORIES } from "@/lib/partners";

// Partner data-room: tabbed by category, with a search bar that filters
// across ALL categories by document title OR the property name it's attached
// to. When a search is active we hide the tabs and render matches grouped by
// category so the partner can see hits across their whole data room.

export default function PartnerDocuments() {
  const [ctx, setCtx] = useState(null);
  const [tab, setTab] = useState(DOC_CATEGORIES[0]);
  const [q, setQ] = useState("");
  // Partner self-upload
  const [upOpen, setUpOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [upTitle, setUpTitle] = useState("");
  const [upCategory, setUpCategory] = useState(DOC_CATEGORIES[0]);
  const [upBusy, setUpBusy] = useState(false);
  const [upErr, setUpErr] = useState(null);
  const refresh = () => getPartnerContext().then(setCtx);
  useEffect(() => { refresh(); }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const canUpload = !!ctx.partner?.id;
  const doUpload = async () => {
    setUpErr(null);
    if (!file) { setUpErr("Choose a file to upload."); return; }
    setUpBusy(true);
    try {
      const { ok, error, simulated } = await uploadOwnDocument(ctx.partner.id, { file, title: upTitle, category: upCategory });
      if (!ok) { setUpErr(error || "Upload failed."); return; }
      if (simulated) { setUpErr("Preview only — not uploaded."); return; }
      setFile(null); setUpTitle(""); setUpOpen(false); refresh();
    } finally { setUpBusy(false); }
  };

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
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap", margin: "8px 0 6px" }}>
        <H size={30} as="h1">Reports &amp; documents</H>
        {canUpload && <Button variant="primary" size="sm" onClick={() => { setUpOpen((o) => !o); setUpErr(null); }}>{upOpen ? "Cancel" : "Upload document"}</Button>}
      </div>
      <Muted style={{ marginBottom: 20 }}>Your agreements, BER certs, valuations and reports — uploaded by you or shared by the Homely team, and also available on each property.</Muted>

      {upOpen && (
        <Card style={{ marginBottom: 18 }}>
          <Eyebrow color={P.muted}>Upload a document</Eyebrow>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end", marginTop: 12 }}>
            <label style={{ flex: 2, minWidth: 180 }}>
              <span style={upLbl}>Title</span>
              <input style={upInp} value={upTitle} onChange={(e) => setUpTitle(e.target.value)} placeholder="e.g. Bank loan offer" />
            </label>
            <label style={{ flex: 1, minWidth: 160 }}>
              <span style={upLbl}>Category</span>
              <select style={upInp} value={upCategory} onChange={(e) => setUpCategory(e.target.value)}>
                {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
            <input type="file" onChange={(e) => { setFile(e.target.files?.[0] || null); if (!upTitle && e.target.files?.[0]) setUpTitle(e.target.files[0].name.replace(/\.[^.]+$/, "")); }} style={{ fontSize: 12.5, fontFamily: PFONT }} />
            <Button variant="primary" size="sm" onClick={doUpload} disabled={upBusy}>{upBusy ? "Uploading…" : "Upload"}</Button>
          </div>
          {upErr && <p style={{ color: "#B04A3F", fontSize: 12.5, marginTop: 10, marginBottom: 0 }}>{upErr}</p>}
        </Card>
      )}

      {/* Search */}
      <div style={{ marginBottom: 16, display: "flex", gap: 10, alignItems: "center", background: P.surface, border: `1px solid ${P.line}`, borderRadius: 2, padding: "6px 14px", maxWidth: 440 }}>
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
          <div style={{ fontSize: 11, fontWeight: 700, color: P.muted, marginBottom: 8 }}>{g.category} · {g.docs.length}</div>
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

const upLbl = { fontSize: 11, fontWeight: 600, color: P.muted, marginBottom: 5, display: "block" };
const upInp = { width: "100%", padding: "9px 11px", borderRadius: 2, border: `1px solid ${P.line}`, fontSize: 13.5, fontFamily: PFONT, color: P.ink, background: P.surface, boxSizing: "border-box" };
