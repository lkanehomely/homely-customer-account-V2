"use client";

import { useEffect, useMemo, useState } from "react";
import HomeCard from "@/components/HomeCard";
import { H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT, RADIUS } from "@/lib/theme";
import { getHomes, COUNTIES } from "@/lib/data/homes";

export default function HomesPage() {
  const [homes, setHomes] = useState([]);
  const [county, setCounty] = useState("All counties");
  const [beds, setBeds] = useState("Any");
  const [avail, setAvail] = useState("All");
  const [, setTick] = useState(0);

  useEffect(() => { getHomes().then(setHomes); }, []);

  const filtered = useMemo(() => {
    return homes.filter((h) => {
      if (county !== "All counties" && h.county !== county) return false;
      if (avail === "Available" && h.status !== "available") return false;
      if (avail === "Coming soon" && h.status !== "coming-soon") return false;
      if (beds !== "Any") {
        const min = parseInt(beds, 10);
        const max = parseInt((h.beds.match(/(\d+)(?!.*\d)/) || [])[1] || "0", 10);
        if (max < min) return false;
      }
      return true;
    });
  }, [homes, county, beds, avail]);

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      {/* Hero */}
      <Eyebrow>Our homes</Eyebrow>
      <H size={34} as="h1" style={{ marginTop: 6, maxWidth: 520 }}>Find a home you'll want to own</H>
      <Muted size={14.5} style={{ marginTop: 10, marginBottom: 22, maxWidth: 480 }}>
        Quality homes in well-connected Irish locations. Browse what's available, or propose a home you've found and we'll assess it.
      </Muted>

      {/* Filter bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, padding: "12px 16px", marginBottom: 18, boxShadow: "0 1px 2px rgba(22,58,43,0.04)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13.5, fontWeight: 600, color: C.ink }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
          Filter homes
        </span>
        <div style={{ flex: 1 }} />
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: C.body }}>
          County
          <Select value={county} onChange={setCounty} options={["All counties", ...COUNTIES]} />
        </label>
        <div style={{ display: "flex", gap: 6 }}>
          {["Any", "2+", "3+", "4+"].map((b) => (
            <button key={b} type="button" onClick={() => setBeds(b)} style={chip(beds === b)}>{b}</button>
          ))}
        </div>
        <Select value={avail} onChange={setAvail} options={["All", "Available", "Coming soon"]} label="Availability" />
      </div>

      <Muted size={13} style={{ marginBottom: 14 }}>Showing {filtered.length} home{filtered.length === 1 ? "" : "s"}</Muted>

      {filtered.length ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
          {filtered.map((h) => <HomeCard key={h.id} home={h} onChange={() => setTick((t) => t + 1)} />)}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "48px 20px", background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg }}>
          <div style={{ fontSize: 30, marginBottom: 8 }}>🏡</div>
          <div style={{ fontWeight: 600, color: C.ink, marginBottom: 4 }}>No homes match those filters — yet.</div>
          <Muted size={13} style={{ marginBottom: 14 }}>New homes are added regularly. Try widening your search.</Muted>
          <button type="button" onClick={() => { setCounty("All counties"); setBeds("Any"); setAvail("All"); }} style={{ ...chip(false), fontWeight: 600 }}>Clear filters</button>
        </div>
      )}
    </div>
  );
}

function chip(active) {
  return {
    padding: "7px 13px", borderRadius: RADIUS.pill, cursor: "pointer", fontFamily: FONT, fontSize: 12.5, fontWeight: 600,
    border: `1px solid ${active ? C.green : C.line}`, background: active ? C.green : "#fff", color: active ? "#fff" : C.body,
  };
}

function Select({ value, onChange, options, label }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}
      style={{ appearance: "none", WebkitAppearance: "none", padding: "8px 30px 8px 12px", borderRadius: RADIUS.md, border: `1px solid ${C.line}`, background: `#fff url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2386897F' stroke-width='2.5' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") no-repeat right 10px center`, fontFamily: FONT, fontSize: 13, color: C.ink, cursor: "pointer" }}>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
