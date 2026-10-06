"use client";

import { useEffect, useMemo, useState } from "react";
import HomeCard from "@/components/HomeCard";
import { H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, FONT, RADIUS } from "@/lib/theme";
import { getHomes, isPublic } from "@/lib/homes";

// Mirrors the Homely marketing site's PropertyExplorer: a cream filter card
// with County / Town / Max rent / Status selects, a Bedrooms chip row, and a
// Reset link. Only shows counties/towns we actually have homes in so the
// dropdowns stay relevant.

const BED_OPTIONS = [
  { label: "Any", value: 0 },
  { label: "1+", value: 1 },
  { label: "2+", value: 2 },
  { label: "3+", value: 3 },
  { label: "4+", value: 4 },
];

const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Available", value: "available" },
  { label: "Coming soon", value: "coming-soon" },
];

const PRICE_OPTIONS = [
  { label: "Any budget", value: 0 },
  { label: "Up to €1,500 / mo", value: 1500 },
  { label: "Up to €2,000 / mo", value: 2000 },
  { label: "Up to €2,500 / mo", value: 2500 },
  { label: "Up to €3,000 / mo", value: 3000 },
  { label: "€3,000+ / mo", value: Number.POSITIVE_INFINITY },
];

// Lowest rent available for a listing — min across unit types for a dev, else monthly.
function fromRent(h) {
  const unitRents = (h.types || []).map((u) => u.rent).filter((n) => typeof n === "number");
  if (unitRents.length > 0) return Math.min(...unitRents);
  return h.monthly;
}

// Minimum bed count parsed from the beds string (e.g. "2-3 bed" → 2).
function bedsMin(h) {
  const m = String(h.beds || "").match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

export default function HomesPage() {
  const [homes, setHomes] = useState([]);
  const [county, setCounty] = useState("all");
  const [town, setTown] = useState("all");
  const [beds, setBeds] = useState(0);
  const [maxRent, setMaxRent] = useState(0);
  const [status, setStatus] = useState("all");
  const [, setTick] = useState(0);

  // Hide occupied / sold / let homes at the base layer — "Available homes" means
  // homes currently available (or coming soon / reserved), never ones that have
  // moved past that point.
  useEffect(() => { getHomes().then((hs) => setHomes((hs || []).filter((h) => isPublic(h.status)))); }, []);

  const counties = useMemo(
    () => Array.from(new Set(homes.map((h) => h.county).filter(Boolean))).sort(),
    [homes],
  );
  const towns = useMemo(() => {
    const pool = county === "all" ? homes : homes.filter((h) => h.county === county);
    return Array.from(new Set(pool.map((h) => h.town).filter(Boolean))).sort();
  }, [homes, county]);

  const filtered = useMemo(() => homes.filter((h) => {
    if (county !== "all" && h.county !== county) return false;
    if (town !== "all" && h.town !== town) return false;
    if (bedsMin(h) < beds) return false;
    if (status !== "all" && h.status !== status) return false;
    if (maxRent > 0) {
      const rent = fromRent(h);
      if (rent == null) return false;
      if (maxRent === Number.POSITIVE_INFINITY) {
        if (rent < 3000) return false;
      } else if (rent > maxRent) {
        return false;
      }
    }
    return true;
  }), [homes, county, town, beds, maxRent, status]);

  const reset = () => { setCounty("all"); setTown("all"); setBeds(0); setMaxRent(0); setStatus("all"); };
  const anyActive = county !== "all" || town !== "all" || beds !== 0 || maxRent !== 0 || status !== "all";

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      {/* Hero */}
      <Eyebrow>Our homes</Eyebrow>
      <H size={34} as="h1" style={{ marginTop: 6, maxWidth: 520 }}>Find a home you'll want to own</H>
      <Muted size={14.5} style={{ marginTop: 10, marginBottom: 22, maxWidth: 480 }}>
        Quality homes in well-connected Irish locations. Browse what's available, or propose a home you've found and we'll assess it.
      </Muted>

      {/* Filter card */}
      <div style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: RADIUS.lg, padding: 18, marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 600, color: C.ink }}>
            <IconSliders /> Filter homes
          </div>
          {anyActive && (
            <button type="button" onClick={reset}
              style={{ background: "none", border: "none", color: C.green, fontSize: 12.5, fontWeight: 600, cursor: "pointer", fontFamily: FONT, textDecoration: "underline", textUnderlineOffset: 2 }}>
              Reset filters
            </button>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
          <Field label="County">
            <Select value={county} onChange={(v) => { setCounty(v); setTown("all"); }}>
              <option value="all">All counties</option>
              {counties.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Town">
            <Select value={town} onChange={setTown} disabled={towns.length === 0}>
              <option value="all">All towns</option>
              {towns.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>
          <Field label="Max rent">
            <Select value={maxRent} onChange={(v) => setMaxRent(Number(v))}>
              {PRICE_OPTIONS.map((p) => <option key={p.label} value={p.value}>{p.label}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={status} onChange={setStatus}>
              {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </Select>
          </Field>
        </div>

        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: C.body, marginBottom: 6 }}>Bedrooms</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {BED_OPTIONS.map((b) => (
              <button key={b.value} type="button" onClick={() => setBeds(b.value)} aria-pressed={beds === b.value} style={bedChip(beds === b.value)}>
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Muted size={13} style={{ marginBottom: 14 }}>Showing {filtered.length} home{filtered.length === 1 ? "" : "s"}</Muted>

      {filtered.length ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 18 }}>
          {filtered.map((h) => <HomeCard key={h.id} home={h} onChange={() => setTick((t) => t + 1)} />)}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "48px 20px", background: C.surface, border: `1px dashed ${C.line}`, borderRadius: RADIUS.lg, color: C.muted, fontSize: 13.5 }}>
          No homes match those filters yet, try widening your search, or{" "}
          <button type="button" onClick={reset} style={{ background: "none", border: "none", color: C.green, fontWeight: 600, cursor: "pointer", fontFamily: FONT, fontSize: 13.5, padding: 0 }}>reset the filters</button>.
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 11.5, fontWeight: 600, color: C.body }}>
      {label}
      {children}
    </label>
  );
}

function Select({ value, onChange, disabled, children }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      style={{
        appearance: "none", WebkitAppearance: "none",
        height: 42, padding: "0 32px 0 12px",
        borderRadius: RADIUS.md,
        border: `1px solid ${C.line}`,
        background: `#fff url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2386897F' stroke-width='2.5' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>") no-repeat right 12px center`,
        fontFamily: FONT, fontSize: 14, color: C.ink,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}>
      {children}
    </select>
  );
}

function bedChip(active) {
  return {
    height: 42, padding: "0 18px",
    borderRadius: RADIUS.md,
    cursor: "pointer", fontFamily: FONT, fontSize: 14, fontWeight: 500,
    border: `1px solid ${active ? C.green : C.line}`,
    background: active ? C.green : "#fff",
    color: active ? "#fff" : C.body,
    transition: "background .15s ease, color .15s ease, border-color .15s ease",
  };
}

function IconSliders() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
      <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
      <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
      <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
    </svg>
  );
}
