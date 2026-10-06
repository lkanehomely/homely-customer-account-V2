"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { getHomes, STATUS_LABEL } from "@/lib/homes";
import { getPropertyOwners } from "@/lib/partnersAdmin";

const STATUS_TONE = {
  available: { bg: "#E4F2EA", fg: "#2E5A42" },
  "coming-soon": { bg: "#FBEFD6", fg: "#8A6D1F" },
  reserved: { bg: "#FCE7E4", fg: "#9A4A3F" },
  sold: { bg: "#ECECEE", fg: "#6B6B72" },
  let: { bg: "#ECECEE", fg: "#6B6B72" },
};

export default function AdminPropertiesPage() {
  const [homes, setHomes] = useState(null);
  const [owners, setOwners] = useState({});

  useEffect(() => { getHomes().then(setHomes); getPropertyOwners().then(setOwners); }, []);

  return (
    <div style={{ fontFamily: FONT, color: C.ink }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.09em", color: "#8A8A90", textTransform: "uppercase" }}>Listings</div>
          <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 700, margin: "2px 0 0", color: "#1c1c22" }}>Properties</h1>
        </div>
        <Link href="/admin/properties/new" style={{ background: C.green, color: "#fff", textDecoration: "none", fontSize: 13.5, fontWeight: 600, padding: "9px 15px", borderRadius: RADIUS.md }}>+ Add property</Link>
      </div>
      <p style={{ color: "#6B6B72", fontSize: 13.5, margin: "0 0 18px" }}>
        The source of truth for listings — these appear in the customer account and, once merged, on the website.
      </p>

      {!SUPABASE_ENABLED && (
        <div style={{ background: "#FBEFD6", border: "1px solid #EAD9A8", color: "#7A611B", borderRadius: RADIUS.md, padding: "10px 14px", fontSize: 13, marginBottom: 16 }}>
          Showing prototype data (read-only). Connect Supabase (<code>NEXT_PUBLIC_USE_SUPABASE=1</code>) to add and edit properties.
        </div>
      )}

      {homes === null ? (
        <p style={{ color: "#8A8A90", fontSize: 13.5 }}>Loading…</p>
      ) : (
        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", background: "#fff", border: "1px solid #E7E7EA", borderRadius: RADIUS.lg }}>
         <div style={{ minWidth: 820 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr 1.2fr 1.2fr 0.9fr auto", gap: 12, padding: "11px 18px", borderBottom: "1px solid #EFEFF1", fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", color: "#9A9AA0", textTransform: "uppercase" }}>
            <span>Property</span><span>Location</span><span>Owner</span><span>Occupier</span><span>Status</span><span></span>
          </div>
          {homes.map((h) => {
            const tone = STATUS_TONE[h.status] || STATUS_TONE.let;
            const a = owners[h.id] || {};
            // Only show an occupier once the home is reserved (or beyond) — an
            // available / coming-soon home has no occupier yet.
            const occupier = ["reserved", "sold", "let"].includes(h.status) ? a.occupier : null;
            return (
              <div key={h.id} style={{ display: "grid", gridTemplateColumns: "1.7fr 1fr 1.2fr 1.2fr 0.9fr auto", gap: 12, padding: "13px 18px", borderBottom: "1px solid #F3F3F5", alignItems: "center" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "#1c1c22" }}>{h.name}</div>
                  <div style={{ fontSize: 12, color: "#9A9AA0" }}>{h.beds} · from €{(h.monthly || 0).toLocaleString()}/mo</div>
                </div>
                <span style={{ fontSize: 13, color: "#4A4A50" }}>{h.town || h.county}</span>
                <span style={{ fontSize: 13, color: a.owner ? "#4A4A50" : "#B7B7BD" }}>{a.owner || "Unassigned"}</span>
                <span style={{ fontSize: 13, color: occupier ? "#4A4A50" : "#B7B7BD" }}>{occupier || "—"}</span>
                <span><span style={{ background: tone.bg, color: tone.fg, fontSize: 11.5, fontWeight: 600, padding: "3px 9px", borderRadius: 999 }}>{STATUS_LABEL[h.status] || h.status}</span></span>
                <Link href={`/admin/properties/${h.id}`} style={{ fontSize: 13, color: C.green, fontWeight: 600, textDecoration: "none", whiteSpace: "nowrap" }}>Edit →</Link>
              </div>
            );
          })}
          {homes.length === 0 && <div style={{ padding: 22, color: "#9A9AA0", fontSize: 13.5 }}>No properties yet. Add your first.</div>}
         </div>
        </div>
      )}
    </div>
  );
}
