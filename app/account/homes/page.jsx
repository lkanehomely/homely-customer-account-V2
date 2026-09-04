"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import HomeCard from "@/components/HomeCard";
import { H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT, RADIUS } from "@/lib/theme";
import { getHomes, COUNTIES } from "@/lib/data/homes";

export default function HomesPage() {
  const [homes, setHomes] = useState([]);
  const [county, setCounty] = useState("All");
  const [beds, setBeds] = useState("Any");
  const [avail, setAvail] = useState("All");
  const [tick, setTick] = useState(0); // re-read saved/viewed state

  useEffect(() => { getHomes().then(setHomes); }, []);

  const filtered = useMemo(() => {
    return homes.filter((h) => {
      if (county !== "All" && h.county !== county) return false;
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

  const chip = (active) => ({
    padding: "7px 13px", borderRadius: RADIUS.pill, cursor: "pointer", fontFamily: FONT, fontSize: 12.5, fontWeight: 500,
    border: `1px solid ${active ? C.green : C.line}`, background: active ? C.green : "#fff", color: active ? "#fff" : C.body,
  });

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Find your home</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>Available homes</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 16 }}>
        The one you move into could be the one you own. Save the homes you love and book a viewing.
      </Muted>

      {/* Affordability helper */}
      <Link href="/account/calculator" style={{ textDecoration: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: C.greenTint, border: `1px solid #CFE1D4`, borderRadius: RADIUS.md, padding: "12px 14px", marginBottom: 18 }}>
          <span style={{ fontSize: 18 }}>◆</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: C.greenDark }}>Not sure what you can afford?</div>
            <div style={{ fontSize: 12.5, color: C.body }}>See what you could build towards owning with the affordability calculator.</div>
          </div>
          <span style={{ color: C.green, fontWeight: 600, fontSize: 13 }}>Try it →</span>
        </div>
      </Link>

      {/* Filters */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
        <FilterRow label="County">
          {["All", ...COUNTIES].map((c) => (
            <button key={c} type="button" style={chip(county === c)} onClick={() => setCounty(c)}>{c}</button>
          ))}
        </FilterRow>
        <FilterRow label="Beds">
          {["Any", "2+", "3+", "4+"].map((b) => (
            <button key={b} type="button" style={chip(beds === b)} onClick={() => setBeds(b)}>{b}</button>
          ))}
        </FilterRow>
        <FilterRow label="Status">
          {["All", "Available", "Coming soon"].map((a) => (
            <button key={a} type="button" style={chip(avail === a)} onClick={() => setAvail(a)}>{a}</button>
          ))}
        </FilterRow>
      </div>

      <Muted size={12.5} style={{ marginBottom: 12 }}>Showing {filtered.length} home{filtered.length === 1 ? "" : "s"}</Muted>

      {filtered.length ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
          {filtered.map((h) => (
            <HomeCard key={h.id} home={h} onChange={() => setTick((t) => t + 1)} />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "40px 20px", background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg }}>
          <div style={{ fontSize: 30, marginBottom: 8 }}>🏡</div>
          <div style={{ fontWeight: 600, color: C.ink, marginBottom: 4 }}>No homes match those filters — yet.</div>
          <Muted size={13} style={{ marginBottom: 14 }}>New homes are added regularly. Widen your search, or tell us what you're after.</Muted>
          <button type="button" onClick={() => { setCounty("All"); setBeds("Any"); setAvail("All"); }} style={{ ...chip(false), fontWeight: 600 }}>Clear filters</button>
        </div>
      )}
    </div>
  );
}

function FilterRow({ label, children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
      <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: C.muted, width: 56, flexShrink: 0 }}>{label}</span>
      {children}
    </div>
  );
}
