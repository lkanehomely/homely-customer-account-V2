"use client";

import { useEffect, useMemo, useState } from "react";
import HomeCard from "@/components/HomeCard";
import { H, Muted } from "@/components/ui/kit";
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
      <H size={24}>Available homes</H>
      <Muted size={14} style={{ marginTop: 4, marginBottom: 18 }}>
        Quality homes in well-connected Irish locations. Save the ones you like and book a viewing.
      </Muted>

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

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
        {filtered.map((h) => (
          <HomeCard key={h.id} home={h} onChange={() => setTick((t) => t + 1)} />
        ))}
      </div>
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
