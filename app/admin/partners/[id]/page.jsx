"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { getPartner, PARTNER_TYPE_LABEL } from "@/lib/partnersAdmin";

const euro = (n) => (n ? "€" + Math.round(n).toLocaleString("en-IE") : "—");

export default function AdminPartnerDetail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { getPartner(id).then((x) => { if (x) setP(x); else setMissing(true); }); }, [id]);

  if (missing) return <p style={{ fontFamily: FONT, color: C.muted }}>Partner not found. <Link href="/admin/partners">← All partners</Link></p>;
  if (!p) return <p style={{ fontFamily: FONT, color: C.muted }}>Loading…</p>;

  const committed = (p.properties || []).reduce((a, x) => a + (x.capital?.committed || 0), 0);

  return (
    <div style={{ fontFamily: FONT, color: C.ink }}>
      <Link href="/admin/partners" style={{ fontSize: 13, color: C.muted, textDecoration: "none" }}>← All partners</Link>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, margin: "12px 0 20px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: C.green, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontFamily: FONT_DISPLAY }}>
            {p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </div>
          <div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, color: C.navy }}>{p.name}</div>
            <div style={{ fontSize: 13, color: C.muted }}>{PARTNER_TYPE_LABEL[p.type]} · {p.contact} · {p.email}</div>
          </div>
        </div>
        <a href="/partner" target="_blank" rel="noreferrer" style={{ fontSize: 12.5, fontWeight: 600, color: C.green, textDecoration: "none" }}>Preview partner portal →</a>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 20 }}>
        <Tile label="Developments" value={(p.properties || []).length} />
        <Tile label="Capital committed" value={euro(committed || p.committed)} />
        <Tile label="Partner since" value={p.since ? new Date(p.since).toLocaleDateString("en-IE", { month: "short", year: "numeric" }) : "—"} />
      </div>

      <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.05em", color: C.muted, textTransform: "uppercase", marginBottom: 12 }}>Assigned developments</div>
        {(p.properties || []).length === 0 && <p style={{ fontSize: 13.5, color: C.muted, margin: 0 }}>No developments assigned yet. Assign this partner to a property from the property editor.</p>}
        {(p.properties || []).map((prop) => (
          <div key={prop.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: "1px solid #F1F2F3" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.navy }}>{prop.name}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{prop.town}{prop.county ? `, Co. ${prop.county}` : ""}{prop.capital?.ownershipPct ? ` · ${prop.capital.ownershipPct}% equity` : ""}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>{euro(prop.capital?.committed)}</span>
              <Link href={`/admin/properties/${prop.id}`} style={{ fontSize: 12.5, color: C.green, fontWeight: 600, textDecoration: "none" }}>Edit →</Link>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "#F1F6F2", border: "1px solid #D6E5D9", borderRadius: RADIUS.md, padding: "12px 14px", fontSize: 12.5, color: "#3B5545", lineHeight: 1.5 }}>
        To assign this partner to a development (with capital terms) and link an applicant, open the property in <Link href="/admin/properties" style={{ color: C.green, fontWeight: 600 }}>Properties</Link> → the <strong>Programme assignment</strong> section.
      </div>
    </div>
  );
}

function Tile({ label, value }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #E6E7E8", borderRadius: RADIUS.md, padding: "12px 14px" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.navy }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted }}>{label}</div>
    </div>
  );
}
