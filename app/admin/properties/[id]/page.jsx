"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { getHome, COUNTIES } from "@/lib/homes";
import { saveHome, deleteHome, uploadHomePhoto } from "@/lib/homesAdmin";
import { getPartners, invitePartner, assignPartnerToProperty, getPropertyAssignment, getPropertyDocuments, uploadPropertyDocument, getUnitDocuments, uploadUnitDocument, deletePartnerDocument, DOC_CATEGORIES, PARTNER_TYPES, PARTNER_TYPE_LABEL } from "@/lib/partnersAdmin";
import { getCustomers } from "@/lib/admin";

const STATUSES = ["available", "coming-soon", "reserved", "sold", "let"];
// Primary 4 shown as buttons in the admin UI; "let" is still a valid value in
// the schema for legacy rows but is edited out of the segmented control.
const STATUS_BUTTONS = [
  { value: "coming-soon", label: "Coming soon" },
  { value: "available",   label: "Available now" },
  { value: "reserved",    label: "Reserved" },
  { value: "occupied",    label: "Occupied" },
  { value: "sold",        label: "Purchased" },
];
const OCCUPANCY_STATUSES = ["available", "reserved", "occupied", "purchased"];

const BLANK = {
  id: "", name: "", town: "", county: "", propertyType: "", beds: "", baths: "",
  sizeSqm: "", ber: "", monthly: "", option: "", price: "", setupFee: "", term: "", status: "available",
  remaining: "", availableFrom: "", tone: "#9FE1CB", photo: "", gallery: [], features: [],
  types: [], units: [], blurb: "", placeholder: false,
};

// A unit TYPE (marketing: shown on the website availability page). No occupier or
// valuation here — those are per individual unit below.
const BLANK_TYPE = {
  name: "", beds: "", propertyType: "", sizeSqm: "", status: "available",
  rent: "", option: "", remaining: "", availableCount: "", image: "", gallery: [], spec: "", note: "",
};

// An individual UNIT (private: the unit-by-unit breakdown). Each is one of a unit
// type (homeTypeKey → a type's id) and carries its own occupier/status/pricing/value.
const BLANK_UNIT = {
  label: "", homeTypeKey: "", occupier: "", occupierProfileId: "", status: "available",
  rent: "", option: "", currentValue: "", projectedValue: "",
};

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Transient client key for a newly-added unit type, so individual units can link
// to it before it has a DB id. Resolved to the real id on save (by sort).
const newKey = () => "new-" + Math.random().toString(36).slice(2, 9);

export default function AdminPropertyEditor() {
  const { id } = useParams();
  const router = useRouter();
  const isNew = id === "new";
  const [h, setH] = useState(isNew ? BLANK : null);
  const [featuresText, setFeaturesText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [uploadingUnit, setUploadingUnit] = useState(null);
  const [customers, setCustomers] = useState([]); // for the per-unit occupier picker

  useEffect(() => {
    if (isNew) return;
    getHome(id).then((home) => {
      if (home) { setH({ ...BLANK, ...home }); setFeaturesText((home.features || []).join("\n")); }
      else setError("Property not found.");
    });
  }, [id, isNew]);

  useEffect(() => { getCustomers().then(setCustomers); }, []);

  const set = (patch) => setH((p) => ({ ...p, ...patch }));
  const effectiveId = useMemo(() => (isNew ? (h?.id || slugify(h?.name || "")) : id), [isNew, h, id]);
  // "Multi-unit development" state is derived from whether any unit types exist.
  // The toggle flips it: on → seeds one blank type (if none); off → clears all.
  const isDev = (h?.types?.length ?? 0) > 0;
  const toggleDev = (on) => {
    if (on && !isDev) set({ types: [{ ...BLANK_TYPE, id: newKey() }] });
    if (!on && isDev && confirm("Removing all unit types and individual units, are you sure?")) set({ types: [], units: [] });
  };

  if (h === null) return <p style={{ fontFamily: FONT, color: "#8A8A90", fontSize: 13.5 }}>{error || "Loading…"}</p>;

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!effectiveId) { setError("Set a name/slug before uploading photos."); return; }
    setError(null); setBusy(true);
    try {
      const url = await uploadHomePhoto(effectiveId, file);
      set({ gallery: [...(h.gallery || []), url], photo: h.photo || url });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const onUploadUnit = async (i, e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    if (!effectiveId) { setError("Set a name/slug before uploading photos."); return; }
    setError(null); setUploadingUnit(i);
    try {
      const urls = [];
      for (const f of files) urls.push(await uploadHomePhoto(effectiveId, f));
      const cur = h.types[i]?.gallery || [];
      updateType(h, set, i, { gallery: [...cur, ...urls] });
    } catch (err) { setError(err.message); } finally { setUploadingUnit(null); }
  };

  const removeUnitPhoto = (i, url) => {
    const cur = h.types[i]?.gallery || [];
    updateType(h, set, i, { gallery: cur.filter((u) => u !== url) });
  };

  // Make a unit photo the cover: move it to the front of that unit's gallery.
  const setUnitCover = (i, url) => {
    const cur = h.types[i]?.gallery || [];
    updateType(h, set, i, { gallery: [url, ...cur.filter((u) => u !== url)] });
  };

  const removePhoto = (url) => {
    const gallery = (h.gallery || []).filter((g) => g !== url);
    set({ gallery, photo: h.photo === url ? gallery[0] || "" : h.photo });
  };

  // Make a photo the hero: move it to the front of the gallery and sync `photo`.
  const setHeroPhoto = (url) => {
    const gallery = [url, ...(h.gallery || []).filter((g) => g !== url)];
    set({ gallery, photo: url });
  };

  const save = async () => {
    setError(null);
    const payload = { ...h, id: effectiveId, features: featuresText.split("\n").map((s) => s.trim()).filter(Boolean) };
    if (!payload.id) { setError("A name (or slug) is required."); return; }
    if (!payload.name) { setError("Name is required."); return; }
    setBusy(true);
    try {
      await saveHome(payload);
      setSaved(true);
      router.push("/admin/properties");
    } catch (err) { setError(err.message); setBusy(false); }
  };

  const remove = async () => {
    if (!confirm(`Delete "${h.name}"? This can't be undone.`)) return;
    setBusy(true);
    try { await deleteHome(id); router.push("/admin/properties"); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  const disabled = !SUPABASE_ENABLED || busy;

  return (
    <div style={{ fontFamily: FONT, color: C.ink, maxWidth: 860 }}>
      <Link href="/admin/properties" style={{ color: "#8A8A90", fontSize: 13, textDecoration: "none" }}>← Properties</Link>
      <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 25, fontWeight: 700, margin: "8px 0 18px", color: "#1c1c22" }}>{isNew ? "Add property" : h.name || "Edit property"}</h1>

      {!SUPABASE_ENABLED && (
        <div style={{ background: "#FBEFD6", border: "1px solid #EAD9A8", color: "#7A611B", borderRadius: RADIUS.md, padding: "10px 14px", fontSize: 13, marginBottom: 16 }}>
          Read-only: connect Supabase (<code>NEXT_PUBLIC_USE_SUPABASE=1</code>) with a staff login to save changes.
        </div>
      )}

      {/* First question before anything else: single let or multi-unit dev?
          The answer governs how the rest of the form reads. */}
      <div style={{ background: "#fff", border: `2px solid ${isDev ? C.green : "#E7E7EA"}`, borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.green, marginBottom: 10 }}>Property type</div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 600, color: C.navy, marginBottom: 10 }}>Part of a multi-unit development?</div>
        <div style={{ display: "flex", gap: 8, marginBottom: isDev ? 14 : 0 }}>
          <button type="button" onClick={() => toggleDev(false)}
            style={{ padding: "9px 20px", borderRadius: 2, border: `1px solid ${!isDev ? C.green : "#E7E7EA"}`, background: !isDev ? C.green : "#fff", color: !isDev ? "#fff" : C.ink, fontSize: 13, fontWeight: !isDev ? 600 : 500, cursor: "pointer", fontFamily: FONT }}>
            No, single home
          </button>
          <button type="button" onClick={() => toggleDev(true)}
            style={{ padding: "9px 20px", borderRadius: 2, border: `1px solid ${isDev ? C.green : "#E7E7EA"}`, background: isDev ? C.green : "#fff", color: isDev ? "#fff" : C.ink, fontSize: 13, fontWeight: isDev ? 600 : 500, cursor: "pointer", fontFamily: FONT }}>
            Yes, multi-unit development
          </button>
        </div>
        {isDev && (
          <>
            <p style={{ fontSize: 12.5, color: "#8A8A90", margin: "0 0 10px" }}>
              <strong>Unit types</strong> are the marketing records shown on the website availability page — one per type (e.g. &ldquo;2-bed apartment&rdquo;) with its advertised pricing and how many are available. Set the individual unit-by-unit breakdown (occupiers, per-unit values) below.
            </p>
            {(h.types || []).map((t, i) => (
              <div key={t.id || i} style={{ border: "1px solid #E7E7EA", borderRadius: 2, padding: 12, marginBottom: 10, background: "#FAFAFB" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong style={{ fontSize: 12.5, color: "#4A4A52" }}>{t.name || `Type ${i + 1}`}</strong>
                  <button type="button" onClick={() => set({ types: h.types.filter((_, j) => j !== i) })} style={{ border: "none", background: "none", color: "#B04A3F", cursor: "pointer", fontSize: 13 }}>Remove</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 8, marginBottom: 8 }}>
                  <input style={inpSm} value={t.name || ""} onChange={(e) => updateType(h, set, i, { name: e.target.value })} placeholder="Type name, e.g. The Cedar / 2-bed apt" />
                  <input style={inpSm} value={t.beds || ""} onChange={(e) => updateType(h, set, i, { beds: e.target.value })} placeholder="Beds, e.g. 1 bed" />
                  <input style={inpSm} value={t.propertyType || ""} onChange={(e) => updateType(h, set, i, { propertyType: e.target.value })} placeholder="Type, Apartment" />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "0.8fr 0.9fr 1fr 1fr 1fr", gap: 8, marginBottom: 8 }}>
                  <input style={inpSm} type="number" value={t.sizeSqm ?? ""} onChange={(e) => updateType(h, set, i, { sizeSqm: e.target.value })} placeholder="Size (m²)" />
                  <input style={inpSm} type="number" min="0" value={t.availableCount ?? ""} onChange={(e) => updateType(h, set, i, { availableCount: e.target.value })} placeholder="N available" />
                  <select style={inpSm} value={t.status || "available"} onChange={(e) => updateType(h, set, i, { status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <input style={inpSm} type="number" value={t.rent ?? ""} onChange={(e) => updateType(h, set, i, { rent: e.target.value })} placeholder="Advertised rent (€)" />
                  <input style={inpSm} type="number" value={t.option ?? ""} onChange={(e) => updateType(h, set, i, { option: e.target.value })} placeholder="Advertised option (€)" />
                </div>
                <div style={{ marginBottom: 8 }}>
                  <input style={inpSm} value={t.remaining || ""} onChange={(e) => updateType(h, set, i, { remaining: e.target.value })} placeholder="Availability badge override (optional), e.g. “2 left”" />
                </div>
                <div>
                  <div style={{ fontSize: 11.5, color: "#8A8A90", marginBottom: 6 }}>Type photos — shown for this unit type on the website. The cover is shown first; use <strong>Set cover</strong> to choose which.</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    {(t.gallery || []).map((url, gi) => (
                      <div key={url + gi} style={{ position: "relative", width: 72, height: 54, borderRadius: 2, overflow: "hidden", border: gi === 0 ? `2px solid ${C.green}` : "1px solid #E7E7EA", flexShrink: 0 }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        {gi === 0 ? (
                          <span style={{ position: "absolute", top: 2, left: 2, background: C.green, color: "#fff", fontSize: 8, fontWeight: 700, padding: "0 4px", borderRadius: 2 }}>COVER</span>
                        ) : (
                          <button type="button" onClick={() => setUnitCover(i, url)} style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.62)", color: "#fff", border: "none", fontSize: 8, fontWeight: 700, letterSpacing: 0.3, padding: "2px 0", cursor: "pointer", fontFamily: FONT }}>SET COVER</button>
                        )}
                        <button type="button" onClick={() => removeUnitPhoto(i, url)} style={{ position: "absolute", top: 2, right: 2, width: 15, height: 15, borderRadius: 2, border: "none", background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 11, cursor: "pointer", lineHeight: 1 }}>×</button>
                      </div>
                    ))}
                    <label style={{ ...btnGhost, margin: 0, whiteSpace: "nowrap", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled || uploadingUnit !== null ? 0.6 : 1 }}>
                      {uploadingUnit === i ? "Uploading…" : "+ Photo"}
                      <input type="file" accept="image/*" multiple disabled={disabled || uploadingUnit !== null} onChange={(e) => onUploadUnit(i, e)} style={{ display: "none" }} />
                    </label>
                  </div>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => set({ types: [...(h.types || []), { ...BLANK_TYPE, id: newKey() }] })} style={btnGhost}>+ Add unit type</button>
          </>
        )}
      </div>

      {/* Unit-by-unit breakdown — the individual physical units (Unit 1, Unit 2 …),
          each one of a unit type above, with its own occupier, status, pricing and
          confidential valuation. Private: never shown on the public website. */}
      <div style={{ background: "#fff", border: `2px solid ${C.navy}`, borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.navy, marginBottom: 4 }}>Unit-by-unit breakdown</div>
        <p style={{ fontSize: 12.5, color: "#8A8A90", margin: "0 0 12px" }}>
          One row per physical unit{isDev ? " — pick which unit type each one is" : " (a single-let home has one)"}. Link the occupier&apos;s customer account so it shows in their own account and unlocks their documents; set status, rent, option fee and valuation. These feed each partner&apos;s portfolio value and are never shown on the public website.
        </p>
        {(h.units || []).map((u, i) => (
          <div key={i} style={{ border: "1px solid #E7E7EA", borderRadius: 2, padding: 12, marginBottom: 10, background: "#FAFAFB" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <strong style={{ fontSize: 12.5, color: "#4A4A52" }}>{u.label || `Unit ${i + 1}`}</strong>
              <button type="button" onClick={() => set({ units: h.units.filter((_, j) => j !== i) })} style={{ border: "none", background: "none", color: "#B04A3F", cursor: "pointer", fontSize: 13 }}>Remove</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: isDev ? "1fr 1.2fr 1fr" : "1fr 1fr", gap: 8, marginBottom: 8 }}>
              <input style={inpSm} value={u.label || ""} onChange={(e) => updateUnit(h, set, i, { label: e.target.value })} placeholder="Label, e.g. Unit 1" />
              {isDev && (
                <select style={inpSm} value={u.homeTypeKey || ""} onChange={(e) => updateUnit(h, set, i, { homeTypeKey: e.target.value })}>
                  <option value="">Unit type…</option>
                  {(h.types || []).map((t, ti) => <option key={t.id || ti} value={t.id}>{t.name || `Type ${ti + 1}`}</option>)}
                </select>
              )}
              <select style={inpSm} value={u.status || "available"} onChange={(e) => updateUnit(h, set, i, { status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {/* Occupier: link a customer account (assigns them to this unit across all
                their accounts) and/or a display name shown to the partner. */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
              <select style={inpSm} value={u.occupierProfileId || ""} onChange={(e) => {
                const pid = e.target.value;
                const c = customers.find((x) => x.id === pid);
                updateUnit(h, set, i, { occupierProfileId: pid, occupier: pid ? (c?.name || u.occupier || "") : u.occupier });
              }}>
                <option value="">Occupier account… (optional)</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}{c.email ? ` · ${c.email}` : ""}</option>)}
              </select>
              <input style={inpSm} value={u.occupier || ""} onChange={(e) => updateUnit(h, set, i, { occupier: e.target.value })} placeholder="Occupier name (shown to the partner)" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
              <input style={inpSm} type="number" value={u.rent ?? ""} onChange={(e) => updateUnit(h, set, i, { rent: e.target.value })} placeholder="Monthly rent (€)" />
              <input style={inpSm} type="number" value={u.option ?? ""} onChange={(e) => updateUnit(h, set, i, { option: e.target.value })} placeholder="Option payment (€)" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input style={inpSm} type="number" value={u.currentValue ?? ""} onChange={(e) => updateUnit(h, set, i, { currentValue: e.target.value })} placeholder="Current value (€)" />
              <input style={inpSm} type="number" value={u.projectedValue ?? ""} onChange={(e) => updateUnit(h, set, i, { projectedValue: e.target.value })} placeholder="Projected value (€)" />
            </div>
            {/* Per-unit documents & agreements (tenant-visible ones reach only this
                unit's occupier). Needs a saved unit to attach files to. */}
            {u.id
              ? <UnitDocuments homeId={id} unitId={u.id} />
              : <div style={{ fontSize: 11.5, color: "#8A8A90", marginTop: 8 }}>Save the property to attach documents to this unit.</div>}
          </div>
        ))}
        <button type="button" onClick={() => set({ units: [...(h.units || []), { ...BLANK_UNIT }] })} style={btnGhost}>+ Add unit</button>
      </div>

      <Section title="Basics">
        <Row>
          <Field label="Name" span={2}><input style={inp} value={h.name} onChange={(e) => set({ name: e.target.value })} placeholder="Riverside Manor" /></Field>
        </Row>
        <Row>
          <Field label="Slug (URL id)" span={2}><input style={inp} value={effectiveId} disabled={!isNew} onChange={(e) => set({ id: slugify(e.target.value) })} placeholder="riverside-manor" /></Field>
        </Row>
        <Field label="Status">
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {STATUS_BUTTONS.map((s) => {
              const active = h.status === s.value;
              return (
                <button key={s.value} type="button" onClick={() => set({ status: s.value })}
                  style={{ padding: "9px 16px", borderRadius: 2, border: `1px solid ${active ? C.green : "#E7E7EA"}`,
                    background: active ? C.green : "#fff", color: active ? "#fff" : C.ink,
                    fontSize: 13, fontWeight: active ? 600 : 500, cursor: "pointer", fontFamily: FONT }}>
                  {s.label}
                </button>
              );
            })}
          </div>
        </Field>
        <Row>
          <Field label="Town"><input style={inp} value={h.town} onChange={(e) => set({ town: e.target.value })} placeholder="Kilcullen, Co. Kildare" /></Field>
          <Field label="County">
            <input style={inp} list="counties" value={h.county} onChange={(e) => set({ county: e.target.value })} placeholder="Kildare" />
            <datalist id="counties">{COUNTIES.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
        </Row>
        <Row>
          <Field label="Property type"><input style={inp} value={h.propertyType} onChange={(e) => set({ propertyType: e.target.value })} placeholder="Duplex" /></Field>
          <Field label="BER"><input style={inp} value={h.ber} onChange={(e) => set({ ber: e.target.value })} placeholder="A2" /></Field>
        </Row>
      </Section>

      <Section title="Specs & pricing">
        <Row>
          <Field label="Beds"><input style={inp} value={h.beds} onChange={(e) => set({ beds: e.target.value })} placeholder="1-3 bed" /></Field>
          <Field label="Baths"><input style={inp} type="number" value={h.baths} onChange={(e) => set({ baths: e.target.value })} placeholder="2" /></Field>
          <Field label="Size (m²)"><input style={inp} type="number" value={h.sizeSqm} onChange={(e) => set({ sizeSqm: e.target.value })} placeholder="111" /></Field>
        </Row>
        <Row>
          <Field label="Monthly rent (€)"><input style={inp} type="number" value={h.monthly} onChange={(e) => set({ monthly: e.target.value })} placeholder="1800" /></Field>
          <Field label="Purchase option payment / month (€)"><input style={inp} type="number" value={h.option} onChange={(e) => set({ option: e.target.value })} placeholder="420" /></Field>
          <Field label="Price (€)"><input style={inp} type="number" value={h.price} onChange={(e) => set({ price: e.target.value })} placeholder="395000" /></Field>
          <Field label="Setup fee (€)"><input style={inp} type="number" value={h.setupFee} onChange={(e) => set({ setupFee: e.target.value })} placeholder="10000" /></Field>
        </Row>
        <Row>
          <Field label="Term"><input style={inp} value={h.term} onChange={(e) => set({ term: e.target.value })} placeholder="3–5 years" /></Field>
          <Field label="Remaining"><input style={inp} value={h.remaining} onChange={(e) => set({ remaining: e.target.value })} placeholder="Only 3 remaining" /></Field>
          <Field label="Available from"><input style={inp} value={h.availableFrom} onChange={(e) => set({ availableFrom: e.target.value })} placeholder="Q1 2027" /></Field>
        </Row>
        <Row>
          <Field label="Card tone (hex)"><input style={inp} value={h.tone} onChange={(e) => set({ tone: e.target.value })} placeholder="#9FE1CB" /></Field>
        </Row>
      </Section>

      <Section title="Photos">
        <p style={{ fontSize: 12.5, color: "#8A8A90", margin: "0 0 10px" }}>The hero photo (marked <strong>HERO</strong>) is shown on the listing card and at the top of the detail page. Use <strong>Set as hero</strong> on any photo to choose it. Uploads go to the public homes-media bucket.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
          {(h.gallery || []).map((url, i) => (
            <div key={url} style={{ position: "relative", width: 120, height: 84, borderRadius: 2, overflow: "hidden", border: i === 0 ? `2px solid ${C.green}` : "1px solid #E7E7EA" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              {i === 0 ? (
                <span style={{ position: "absolute", top: 4, left: 4, background: C.green, color: "#fff", fontSize: 9.5, fontWeight: 700, padding: "1px 6px", borderRadius: 2 }}>HERO</span>
              ) : (
                <button type="button" onClick={() => setHeroPhoto(url)} style={{ position: "absolute", left: 4, bottom: 4, background: "rgba(0,0,0,0.62)", color: "#fff", border: "none", fontSize: 9.5, fontWeight: 600, padding: "3px 8px", borderRadius: 2, cursor: "pointer", fontFamily: FONT }}>Set as hero</button>
              )}
              <button type="button" onClick={() => removePhoto(url)} style={{ position: "absolute", top: 4, right: 4, width: 18, height: 18, borderRadius: 2, border: "none", background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 12, cursor: "pointer", lineHeight: 1 }}>×</button>
            </div>
          ))}
        </div>
        <label style={{ ...btnGhost, opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer", display: "inline-block" }}>
          {busy ? "Uploading…" : "Upload photo"}
          <input type="file" accept="image/*" onChange={onUpload} disabled={disabled} style={{ display: "none" }} />
        </label>
      </Section>

      <Section title="Content">
        <Field label="Blurb"><textarea style={{ ...inp, minHeight: 90, resize: "vertical" }} value={h.blurb} onChange={(e) => set({ blurb: e.target.value })} placeholder="Short description…" /></Field>
        <Field label="Features (one per line)"><textarea style={{ ...inp, minHeight: 100, resize: "vertical" }} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} placeholder={"A2 BER with heat pumps\nOwn-door access and parking"} /></Field>
        <label style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#4A4A52", marginTop: 10 }}>
          <input type="checkbox" checked={!!h.placeholder} onChange={(e) => set({ placeholder: e.target.checked })} />
          <span><strong>Placeholder figures</strong>, show "Indicative figures" callout on the public listing until the real numbers are confirmed.</span>
        </label>
      </Section>

      {isNew
        ? <div style={{ background: "#F4F5F6", border: "1px dashed #D6D7DA", borderRadius: RADIUS.md, padding: "14px 16px", fontSize: 13, color: "#6B6B72", marginBottom: 14 }}>Save the property first, then assign the partner (owner) to it. Occupiers are set in the unit-by-unit breakdown above.</div>
        : <><ProgrammeAssignment homeId={id} hasUnits={(h.units || []).length > 0}
              unitCurrent={(h.units || []).reduce((a, u) => a + (Number(u.currentValue) || 0), 0)}
              unitProjected={(h.units || []).reduce((a, u) => a + (Number(u.projectedValue) || 0), 0)}
              unitRent={(h.units || []).filter((u) => u.occupier).reduce((a, u) => a + (Number(u.rent) || 0), 0)}
              unitOption={(h.units || []).filter((u) => u.occupier).reduce((a, u) => a + (Number(u.option) || 0), 0)} /><PropertyDocuments homeId={id} /></>}

      {error && <p style={{ color: "#B04A3F", fontSize: 13, background: "#FCE7E4", border: "1px solid #F0C3BC", borderRadius: 2, padding: "9px 12px" }}>{error}</p>}

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 18, flexWrap: "wrap" }}>
        <button type="button" onClick={save} disabled={disabled} style={{ ...btnPrimary, opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>{busy ? "Saving…" : saved ? "Saved ✓" : "Save property"}</button>
        <Link href="/admin/properties" style={{ ...btnGhost, textDecoration: "none" }}>Cancel</Link>
        {!isNew && <button type="button" onClick={remove} disabled={disabled} style={{ ...btnGhost, color: "#B04A3F", marginLeft: "auto", opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>Delete</button>}
      </div>
    </div>
  );
}

function updateType(h, set, i, patch) {
  set({ types: h.types.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
}

function updateUnit(h, set, i, patch) {
  set({ units: h.units.map((u, j) => (j === i ? { ...u, ...patch } : u)) });
}

function Section({ title, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #E7E7EA", borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#9A9AA0", marginBottom: 12 }}>{title}</div>
      {children}
    </div>
  );
}
function Row({ children }) {
  return <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>{children}</div>;
}
function Field({ label, span = 1, children }) {
  return (
    <label style={{ flex: span, minWidth: 150, display: "block" }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: "#4A4A50", marginBottom: 5, display: "block" }}>{label}</span>
      {children}
    </label>
  );
}

const inp = { width: "100%", padding: "9px 11px", borderRadius: 2, border: "1px solid #DADADE", fontSize: 13.5, fontFamily: FONT, color: "#1c1c22", background: "#fff", boxSizing: "border-box" };
const inpSm = { ...inp, padding: "7px 9px", fontSize: 12.5 };
const btnPrimary = { background: C.green, color: "#fff", border: "none", fontSize: 14, fontWeight: 500, padding: "11px 24px", borderRadius: 2, fontFamily: FONT, cursor: "pointer" };
const btnGhost = { background: "#fff", color: "#4A4A50", border: "1px solid #DADADE", fontSize: 13, fontWeight: 500, padding: "9px 20px", borderRadius: 2, fontFamily: FONT, cursor: "pointer" };
// Read-only figure (e.g. a value summed from units, not directly editable).
const roBox = { ...inpSm, background: "#F4F5F6", color: "#4A4A52", fontWeight: 600, display: "flex", alignItems: "center" };

// ── Programme assignment ─────────────────────────────────────────────────────
// Link a development to an investor/development partner (with capital terms) and
// to the applicant who will live there. Partner → partner_properties; applicant
// → the existing customer_lifecycle.assigned_home_id, so it feeds both the
// applicant's account and the partner portal. Persists once migration 0009 is
// applied; before that (or when Supabase is off) it confirms without saving.
function ProgrammeAssignment({ homeId, hasUnits = false, unitCurrent = 0, unitProjected = 0, unitRent = 0, unitOption = 0 }) {
  const [partners, setPartners] = useState([]);
  const [current, setCurrent] = useState(null);
  const [partnerId, setPartnerId] = useState("");
  const [terms, setTerms] = useState({ monthlyRent: "", monthlyOptionFee: "", upfrontPayment: "", incomeToDate: "", expectedIncome: "", currentValue: "", projectedValue: "", yieldPct: "", loanAmount: "", termMonths: "48", startDate: "", occupancyStatus: "available" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [np, setNp] = useState({ name: "", type: "development", contact: "", email: "" });
  const [npBusy, setNpBusy] = useState(false);

  useEffect(() => {
    getPartners().then(setPartners);
    getPropertyAssignment(homeId).then((a) => {
      setCurrent(a);
      if (a?.partnerId) setPartnerId(a.partnerId);
      // Prefill the form with whatever's already stored, so edits are
      // additive rather than wiping fields that weren't retyped.
      if (a?.terms && Object.keys(a.terms).length) setTerms((prev) => ({ ...prev, ...a.terms }));
    });
  }, [homeId]);

  // Create a partner inline (no need to leave the property page) and select them.
  const createPartner = async () => {
    setErr(null); setMsg(null);
    if (!np.name.trim()) { setErr("Enter the partner / fund name."); return; }
    setNpBusy(true);
    try {
      const { ok, error, simulated } = await invitePartner(np);
      if (!ok) { setErr(error || "Couldn't create the partner."); return; }
      if (simulated) { setMsg(`“${np.name.trim()}” will be created and invited once Supabase is connected.`); setNewOpen(false); return; }
      const list = await getPartners();
      setPartners(list);
      const created = list.find((p) => (p.email || "").toLowerCase() === np.email.trim().toLowerCase());
      if (created) setPartnerId(created.id);
      setMsg(`Created ${np.name.trim()} and sent them a portal invite${created ? ", selected below" : ""}.`);
      setNewOpen(false);
      setNp({ name: "", type: "development", contact: "", email: "" });
    } finally { setNpBusy(false); }
  };

  const savePartner = async () => {
    if (!partnerId) { setErr("Choose a partner first."); return; }
    setErr(null); setMsg(null); setBusy(true);
    try {
      const { ok, error, simulated } = await assignPartnerToProperty(partnerId, homeId, terms);
      if (!ok) { setErr(error || "Couldn't assign the partner."); return; }
      const name = partners.find((p) => p.id === partnerId)?.name;
      setMsg(simulated ? `Assigned ${name} (preview, persists once migration 0009 is applied).` : `Assigned ${name} to this development.`);
    } finally { setBusy(false); }
  };

  const setT = (patch) => setTerms((t) => ({ ...t, ...patch }));

  return (
    <div style={{ background: "#fff", border: `1px solid ${C.green}`, borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.green, marginBottom: 4 }}>Programme assignment</div>
      <p style={{ fontSize: 12.5, color: "#6B6B72", margin: "0 0 14px" }}>
        Assign the investor/development partner (owner) for this home. Occupiers are assigned per unit in the unit-by-unit breakdown above.
        {current?.partnerName ? ` Currently assigned to ${current.partnerName}.` : ""}
      </p>

      {/* Partner */}
      <div style={{ marginBottom: 16 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#4A4A50", marginBottom: 6, display: "block" }}>Partner</span>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <select style={{ ...inp, flex: 2, minWidth: 200 }} value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
            <option value="">Select a partner…</option>
            {partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button type="button" onClick={() => { setNewOpen((o) => !o); setErr(null); }} style={{ background: "none", border: "1px solid #CBD8CF", color: C.green, borderRadius: 2, padding: "7px 16px", fontSize: 12.5, fontWeight: 500, cursor: "pointer", fontFamily: FONT }}>{newOpen ? "Cancel" : "+ New partner"}</button>
        </div>
        {newOpen && (
          <div style={{ marginTop: 10, padding: "12px 14px", border: "1px dashed #CBD8CF", borderRadius: 2, background: "#F7FAF8" }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: C.green, marginBottom: 10 }}>New partner</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Mini label="Partner / fund name"><input style={inpSm} value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} placeholder="Acme Capital" /></Mini>
              <Mini label="Type"><select style={inpSm} value={np.type} onChange={(e) => setNp({ ...np, type: e.target.value })}>{PARTNER_TYPES.map((t) => <option key={t} value={t}>{PARTNER_TYPE_LABEL[t]}</option>)}</select></Mini>
              <Mini label="Primary contact"><input style={inpSm} value={np.contact} onChange={(e) => setNp({ ...np, contact: e.target.value })} placeholder="Alex Carter" /></Mini>
              <Mini label="Email"><input style={inpSm} type="email" value={np.email} onChange={(e) => setNp({ ...np, email: e.target.value })} placeholder="alex@acmecapital.ie" /></Mini>
            </div>
            <button type="button" onClick={createPartner} disabled={npBusy} style={{ ...btnPrimary, marginTop: 10, opacity: npBusy ? 0.5 : 1, cursor: npBusy ? "not-allowed" : "pointer" }}>{npBusy ? "Creating…" : "Create & select"}</button>
          </div>
        )}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
          {hasUnits ? (
            <>
              <Mini label="Monthly rent (occupied units)"><div style={roBox}>{unitRent ? `€${Math.round(unitRent).toLocaleString("en-IE")}` : "—"}</div></Mini>
              <Mini label="Monthly option (occupied units)"><div style={roBox}>{unitOption ? `€${Math.round(unitOption).toLocaleString("en-IE")}` : "—"}</div></Mini>
            </>
          ) : (
            <>
              <Mini label="Monthly rent (€)"><input style={inpSm} type="number" value={terms.monthlyRent} onChange={(e) => setT({ monthlyRent: e.target.value })} placeholder="1850" /></Mini>
              <Mini label="Monthly option (€)"><input style={inpSm} type="number" value={terms.monthlyOptionFee} onChange={(e) => setT({ monthlyOptionFee: e.target.value })} placeholder="350" /></Mini>
            </>
          )}
          <Mini label="Upfront (€)"><input style={inpSm} type="number" value={terms.upfrontPayment} onChange={(e) => setT({ upfrontPayment: e.target.value })} placeholder="12000" /></Mini>
          <Mini label="Income to date (€)"><input style={inpSm} type="number" value={terms.incomeToDate} onChange={(e) => setT({ incomeToDate: e.target.value })} placeholder="34200" /></Mini>
          <Mini label="Expected income (€)"><input style={inpSm} type="number" value={terms.expectedIncome} onChange={(e) => setT({ expectedIncome: e.target.value })} placeholder="117600" /></Mini>
          {hasUnits ? (
            <>
              <Mini label="Current value (from units)"><div style={roBox}>{unitCurrent ? `€${Math.round(unitCurrent).toLocaleString("en-IE")}` : "—"}</div></Mini>
              <Mini label="Projected value (from units)"><div style={roBox}>{unitProjected ? `€${Math.round(unitProjected).toLocaleString("en-IE")}` : "—"}</div></Mini>
            </>
          ) : (
            <>
              <Mini label="Current value (€)"><input style={inpSm} type="number" value={terms.currentValue} onChange={(e) => setT({ currentValue: e.target.value })} placeholder="312000" /></Mini>
              <Mini label="Projected value (€)"><input style={inpSm} type="number" value={terms.projectedValue} onChange={(e) => setT({ projectedValue: e.target.value })} placeholder="360000" /></Mini>
            </>
          )}
          <Mini label="Yield (%)"><input style={inpSm} type="number" value={terms.yieldPct} onChange={(e) => setT({ yieldPct: e.target.value })} placeholder="7.4" /></Mini>
          <Mini label="Loan amount (€)"><input style={inpSm} type="number" value={terms.loanAmount} onChange={(e) => setT({ loanAmount: e.target.value })} placeholder="195000" /></Mini>
          <Mini label="Term (months)"><input style={inpSm} type="number" value={terms.termMonths} onChange={(e) => setT({ termMonths: e.target.value })} placeholder="48" /></Mini>
          <Mini label="Start date"><input style={inpSm} type="date" value={terms.startDate} onChange={(e) => setT({ startDate: e.target.value })} /></Mini>
          <Mini label="Occupancy status">
            <select style={inpSm} value={terms.occupancyStatus} onChange={(e) => setT({ occupancyStatus: e.target.value })}>
              {OCCUPANCY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Mini>
        </div>
        <button type="button" onClick={savePartner} disabled={busy} style={{ ...btnPrimary, marginTop: 12, opacity: busy ? 0.5 : 1, cursor: busy ? "not-allowed" : "pointer" }}>Assign partner</button>
      </div>

      {msg &&<p style={{ color: C.greenDark, fontSize: 12.5, background: C.greenTint, border: "1px solid #CFE1D4", borderRadius: 2, padding: "8px 11px", marginTop: 12, marginBottom: 0 }}>{msg}</p>}
      {err && <p style={{ color: "#B04A3F", fontSize: 12.5, background: "#FCE7E4", border: "1px solid #F0C3BC", borderRadius: 2, padding: "8px 11px", marginTop: 12, marginBottom: 0 }}>{err}</p>}
    </div>
  );
}

function Mini({ label, children }) {
  return (
    <label style={{ display: "block", minWidth: 110, flex: 1 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: "#8A8A90", marginBottom: 4, display: "block" }}>{label}</span>
      {children}
    </label>
  );
}

// ── Property documents & agreements ──────────────────────────────────────────
// Homely adds the property's tenancy / purchase-option / platform-services
// agreements here. All go to the owner's data room; those marked "visible to
// tenant" also appear in the occupier's account.
function PropertyDocuments({ homeId }) {
  const [docs, setDocs] = useState(null);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(DOC_CATEGORIES[0]);
  const [tenantVisible, setTenantVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const refresh = () => getPropertyDocuments(homeId).then(setDocs);
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [homeId]);

  const upload = async () => {
    setErr(null);
    if (!file) { setErr("Choose a file to upload."); return; }
    setBusy(true);
    try {
      const { ok, error, simulated } = await uploadPropertyDocument(homeId, { file, title, category, tenantVisible });
      if (!ok) { setErr(error || "Upload failed."); return; }
      if (simulated) { setErr("Connect Supabase with a staff login to upload real files."); return; }
      setFile(null); setTitle(""); setTenantVisible(false); refresh();
    } finally { setBusy(false); }
  };
  const remove = async (d) => {
    if (!confirm(`Remove "${d.title}"? This deletes the file.`)) return;
    await deletePartnerDocument(d.id, d.storagePath); refresh();
  };

  return (
    <div style={{ background: "#fff", border: `1px solid ${C.green}`, borderRadius: RADIUS.lg, padding: "16px 18px", marginBottom: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.green, marginBottom: 4 }}>Development documents & agreements</div>
      <p style={{ fontSize: 12.5, color: "#6B6B72", margin: "0 0 14px" }}>
        Development-wide agreements — the Homely &amp; developer/investor contracts, platform-services and anything covering the whole scheme. These sit in the owner&apos;s data room. Unit-specific agreements (tenancy, purchase option) go on each unit in the breakdown above. Tick <strong>visible to tenant</strong> only for genuinely shared documents — those reach every occupier of the development.
      </p>

      {docs === null ? <p style={{ fontSize: 13.5, color: C.muted, margin: 0 }}>Loading…</p>
        : docs.length === 0 ? <p style={{ fontSize: 13.5, color: C.muted, margin: "0 0 14px" }}>No documents yet.</p>
        : (
          <div style={{ marginBottom: 14 }}>
            {docs.map((d) => (
              <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #F1F2F3" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: C.navy }}>{d.title}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{d.category}{d.size ? ` · ${d.size}` : ""} · {d.tenantVisible ? "Owner + tenant" : "Owner only"}</div>
                </div>
                <button type="button" onClick={() => remove(d)} style={{ border: "none", background: "none", color: "#B04A3F", cursor: "pointer", fontSize: 12.5, fontWeight: 600 }}>Remove</button>
              </div>
            ))}
          </div>
        )}

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
        <label style={{ flex: 2, minWidth: 180 }}>
          <span style={dlbl}>Title</span>
          <input style={dinp} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tenancy Agreement, 12 Clós na Croise" />
        </label>
        <label style={{ flex: 1, minWidth: 160 }}>
          <span style={dlbl}>Category</span>
          <select style={dinp} value={category} onChange={(e) => setCategory(e.target.value)}>
            {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
        <input type="file" onChange={(e) => { setFile(e.target.files?.[0] || null); if (!title && e.target.files?.[0]) setTitle(e.target.files[0].name.replace(/\.[^.]+$/, "")); }} style={{ fontSize: 12.5, fontFamily: FONT }} />
        <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: C.body, cursor: "pointer" }}>
          <input type="checkbox" checked={tenantVisible} onChange={(e) => setTenantVisible(e.target.checked)} /> Visible to tenant
        </label>
        <button type="button" onClick={upload} disabled={busy || !SUPABASE_ENABLED} style={{ background: C.green, color: "#fff", border: "none", fontSize: 13, fontWeight: 600, padding: "8px 20px", borderRadius: RADIUS.pill, cursor: busy || !SUPABASE_ENABLED ? "not-allowed" : "pointer", opacity: busy || !SUPABASE_ENABLED ? 0.5 : 1, fontFamily: FONT }}>{busy ? "Uploading…" : "Upload document"}</button>
      </div>
      {err && <p style={{ color: "#B04A3F", fontSize: 12.5, background: "#FCE7E4", border: "1px solid #F0C3BC", borderRadius: 2, padding: "8px 11px", marginTop: 10, marginBottom: 0 }}>{err}</p>}
    </div>
  );
}

// Compact, collapsible per-unit document manager shown inside each saved unit in
// the breakdown. Tenant-visible files here reach only this unit's occupier.
function UnitDocuments({ homeId, unitId }) {
  const [open, setOpen] = useState(false);
  const [docs, setDocs] = useState(null);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(DOC_CATEGORIES[0]);
  const [tenantVisible, setTenantVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const refresh = () => getUnitDocuments(unitId).then(setDocs);
  useEffect(() => { if (open && docs === null) refresh(); /* eslint-disable-next-line */ }, [open, unitId]);

  const upload = async () => {
    setErr(null);
    if (!file) { setErr("Choose a file to upload."); return; }
    setBusy(true);
    try {
      const { ok, error, simulated } = await uploadUnitDocument(homeId, unitId, { file, title, category, tenantVisible });
      if (!ok) { setErr(error || "Upload failed."); return; }
      if (simulated) { setErr("Connect Supabase with a staff login to upload real files."); return; }
      setFile(null); setTitle(""); setTenantVisible(false); refresh();
    } finally { setBusy(false); }
  };
  const remove = async (d) => {
    if (!confirm(`Remove "${d.title}"? This deletes the file.`)) return;
    await deletePartnerDocument(d.id, d.storagePath); refresh();
  };

  const count = docs?.length ?? null;
  return (
    <div style={{ marginTop: 10, borderTop: "1px dashed #E2E2E6", paddingTop: 8 }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ background: "none", border: "none", padding: 0, color: C.navy, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: FONT }}>
        {open ? "▾" : "▸"} Documents &amp; agreements{count != null ? ` (${count})` : ""}
      </button>
      {open && (
        <div style={{ marginTop: 8 }}>
          {docs === null ? <p style={{ fontSize: 12.5, color: "#8A8A90", margin: 0 }}>Loading…</p>
            : docs.length === 0 ? <p style={{ fontSize: 12.5, color: "#8A8A90", margin: "0 0 10px" }}>No documents for this unit yet.</p>
            : (
              <div style={{ marginBottom: 10 }}>
                {docs.map((d) => (
                  <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "1px solid #F1F2F3" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: C.navy }}>{d.title}</div>
                      <div style={{ fontSize: 11, color: "#8A8A90" }}>{d.category}{d.size ? ` · ${d.size}` : ""} · {d.tenantVisible ? "Owner + this unit's occupier" : "Owner only"}</div>
                    </div>
                    <button type="button" onClick={() => remove(d)} style={{ border: "none", background: "none", color: "#B04A3F", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Remove</button>
                  </div>
                ))}
              </div>
            )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
            <label style={{ flex: 2, minWidth: 150 }}>
              <span style={dlbl}>Title</span>
              <input style={dinp} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tenancy Agreement" />
            </label>
            <label style={{ flex: 1, minWidth: 140 }}>
              <span style={dlbl}>Category</span>
              <select style={dinp} value={category} onChange={(e) => setCategory(e.target.value)}>
                {DOC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
            <input type="file" onChange={(e) => { setFile(e.target.files?.[0] || null); if (!title && e.target.files?.[0]) setTitle(e.target.files[0].name.replace(/\.[^.]+$/, "")); }} style={{ fontSize: 12, fontFamily: FONT }} />
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, color: C.body, cursor: "pointer" }}>
              <input type="checkbox" checked={tenantVisible} onChange={(e) => setTenantVisible(e.target.checked)} /> Visible to this unit&apos;s occupier
            </label>
            <button type="button" onClick={upload} disabled={busy || !SUPABASE_ENABLED} style={{ background: C.green, color: "#fff", border: "none", fontSize: 12.5, fontWeight: 600, padding: "7px 16px", borderRadius: RADIUS.pill, cursor: busy || !SUPABASE_ENABLED ? "not-allowed" : "pointer", opacity: busy || !SUPABASE_ENABLED ? 0.5 : 1, fontFamily: FONT }}>{busy ? "Uploading…" : "Upload"}</button>
          </div>
          {err && <p style={{ color: "#B04A3F", fontSize: 12, background: "#FCE7E4", border: "1px solid #F0C3BC", borderRadius: 2, padding: "7px 10px", marginTop: 8, marginBottom: 0 }}>{err}</p>}
        </div>
      )}
    </div>
  );
}

const dlbl = { fontSize: 11.5, fontWeight: 600, color: "#4A4A50", marginBottom: 5, display: "block" };
const dinp = { width: "100%", padding: "8px 10px", borderRadius: RADIUS.md, border: "1px solid #DADADE", fontSize: 13, fontFamily: FONT, color: "#1c1c22", background: "#fff", boxSizing: "border-box" };
