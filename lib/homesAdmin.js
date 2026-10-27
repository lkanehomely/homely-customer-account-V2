// ── HOMES ADMIN (write) ──────────────────────────────────────────────────────
// Staff-only writes to the listings source of truth. RLS restricts these to
// users with app_metadata.role = 'staff'. Only meaningful when SUPABASE_ENABLED;
// the prototype stub is read-only.
async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

// Fire-and-forget: tell the Homely marketing website (homely-website) to bust
// its listings cache so the staff edit shows up on www.ownhomely.com without
// waiting for the 5-minute ISR window. Needs NEXT_PUBLIC_WEBSITE_URL +
// WEBSITE_REVALIDATE_SECRET set (both must match the website's env). Failure
// is swallowed, the save already succeeded; the website will catch up on
// its own via ISR within 5 minutes.
async function pingWebsiteRevalidate(slug) {
  const base = process.env.NEXT_PUBLIC_WEBSITE_URL;
  const secret = process.env.WEBSITE_REVALIDATE_SECRET;
  if (!base || !secret) return; // feature unconfigured; silent no-op
  try {
    await fetch(`${base.replace(/\/$/, "")}/api/revalidate-homes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ slug: slug || null }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Non-fatal, ISR will catch up.
  }
}

// app Home shape → DB row.
function toRow(h) {
  const num = (v) => (v === "" || v == null ? null : Number(v));
  return {
    id: h.id,
    name: h.name,
    town: h.town || null,
    county: h.county || null,
    property_type: h.propertyType || null,
    beds: h.beds || null,
    baths: num(h.baths),
    size_sqm: num(h.sizeSqm),
    ber: h.ber || null,
    monthly: num(h.monthly),
    price: num(h.price),
    setup_fee: num(h.setupFee),
    option: num(h.option),
    term: h.term || null,
    status: h.status || "available",
    remaining: h.remaining || null,
    available_from: h.availableFrom || null,
    tone: h.tone || null,
    // Hero = the first photo in the gallery. Staff pick it in the admin by
    // reordering; keep `photo` in sync so the account card (reads `photo`) and
    // the website card (reads `gallery[0]`) show the same hero.
    photo: (h.gallery && h.gallery[0]) || h.photo || null,
    gallery: h.gallery || [],
    features: (h.features || []).filter(Boolean),
    blurb: h.blurb || null,
    placeholder: !!h.placeholder,
  };
}

// Upsert a home and replace its unit types + individual units.
export async function saveHome(h) {
  const supabase = await sb();
  const { error } = await supabase.from("homes").upsert(toRow(h));
  if (error) throw new Error(error.message);

  const num = (v) => (v === "" || v == null ? null : Number(v));

  // ── Unit TYPES (public marketing: home_types) ───────────────────────────────
  // Replace-all. Each type carries an editor key (`id` — a DB uuid for loaded
  // rows, a temp "new-…" for just-added ones) that individual units reference;
  // we map those keys to the freshly inserted DB ids by sort so the unit → type
  // link survives the reinsert.
  await supabase.from("home_types").delete().eq("home_id", h.id);
  const typeSrc = (h.types || []).filter((t) => t.name || t.spec || t.beds || t.propertyType);
  const typeRows = typeSrc.map((t, i) => ({
    home_id: h.id,
    name: t.name || null,
    spec: t.spec || null,
    beds: t.beds || null,
    property_type: t.propertyType || null,
    size_sqm: num(t.sizeSqm),
    status: t.status || "available",
    remaining: t.remaining || null,
    available_count: num(t.availableCount),
    // gallery holds this type's photos; keep `image` as the cover for back-compat.
    gallery: t.gallery && t.gallery.length ? t.gallery : t.image ? [t.image] : [],
    image: (t.gallery && t.gallery[0]) || t.image || null,
    rent: num(t.rent),
    option: num(t.option),
    note: t.note || null,
    sort: i,
  }));
  const keyToTypeId = new Map(); // editor key (t.id) → new DB id
  if (typeRows.length) {
    const { data: inserted, error: te } = await supabase.from("home_types").insert(typeRows).select("id, sort");
    if (te) throw new Error(te.message);
    const idBySort = new Map((inserted || []).map((r) => [r.sort, r.id]));
    typeSrc.forEach((t, i) => { if (t.id) keyToTypeId.set(t.id, idBySort.get(i)); });
  }

  // ── Individual UNITS (private: units) ───────────────────────────────────────
  // Units keep STABLE ids across saves (upsert existing, insert new, delete
  // removed) so documents attached to a unit survive edits — a delete+reinsert
  // would cascade-delete them. home_type_id is resolved from the unit's
  // homeTypeKey via the map above.
  const { data: existingUnits } = await supabase.from("units").select("id, occupier_profile_id").eq("home_id", h.id);
  const unitSrc = (h.units || []).filter(
    (u) => u.label || u.occupier || u.occupierProfileId || u.homeTypeKey || u.rent !== "" || u.option !== "" || u.currentValue !== "" || u.projectedValue !== ""
  );
  const keptIds = new Set(unitSrc.filter((u) => u.id).map((u) => u.id));
  const toDelete = (existingUnits || []).map((u) => u.id).filter((id) => !keptIds.has(id));
  if (toDelete.length) {
    // Removing a unit cascade-deletes its documents (partner_documents.unit_id).
    const { error: de } = await supabase.from("units").delete().in("id", toDelete);
    if (de) throw new Error(de.message);
  }
  const unitRows = unitSrc.map((u, i) => ({
    ...(u.id ? { id: u.id } : {}),
    home_id: h.id,
    home_type_id: (u.homeTypeKey && keyToTypeId.get(u.homeTypeKey)) || null,
    label: u.label || null,
    occupier: u.occupier || null,
    occupier_profile_id: u.occupierProfileId || null,
    status: u.status || "available",
    rent: num(u.rent),
    option: num(u.option),
    current_value: num(u.currentValue),
    projected_value: num(u.projectedValue),
    sort: i,
  }));
  // Split so rows without an id don't send a null PK (which would break the insert).
  const updateRows = unitRows.filter((r) => r.id);
  const insertRows = unitRows.filter((r) => !r.id);
  if (updateRows.length) {
    const { error: ue } = await supabase.from("units").upsert(updateRows, { onConflict: "id" });
    if (ue) throw new Error(ue.message);
  }
  if (insertRows.length) {
    const { error: ie } = await supabase.from("units").insert(insertRows);
    if (ie) throw new Error(ie.message);
  }

  // ── Occupier → customer account links ───────────────────────────────────────
  // Each unit occupier that is a real customer is assigned to this home and their
  // specific unit label, so it shows in their own account/journey and unlocks
  // their tenant document access (0014). Occupiers dropped from the home are
  // unassigned — but only if they were still pointed at THIS home (never clobber
  // someone who has since been reassigned elsewhere).
  const prevOccupiers = new Set((existingUnits || []).map((u) => u.occupier_profile_id).filter(Boolean));
  const newOccupiers = new Map(); // profileId → unit label
  unitSrc.forEach((u) => { if (u.occupierProfileId) newOccupiers.set(u.occupierProfileId, u.label || null); });
  for (const [profileId, label] of newOccupiers) {
    const { error: le } = await supabase.from("customer_lifecycle")
      .upsert({ profile_id: profileId, assigned_home_id: h.id, assigned_property_label: label }, { onConflict: "profile_id" });
    if (le) throw new Error(`Couldn't link occupier to their account: ${le.message}`);
  }
  const removed = [...prevOccupiers].filter((pid) => !newOccupiers.has(pid));
  if (removed.length) {
    const { error: re } = await supabase.from("customer_lifecycle")
      .update({ assigned_home_id: null, assigned_property_label: null })
      .in("profile_id", removed)
      .eq("assigned_home_id", h.id);
    if (re) throw new Error(`Couldn't unassign a former occupier: ${re.message}`);
  }
  pingWebsiteRevalidate(h.id);
}

export async function deleteHome(id) {
  const supabase = await sb();
  const { error } = await supabase.from("homes").delete().eq("id", id);
  if (error) throw new Error(error.message);
  pingWebsiteRevalidate(id);
}

// Upload a photo to the public homes-media bucket; returns its public URL.
export async function uploadHomePhoto(homeId, file) {
  const supabase = await sb();
  const clean = (file.name || "photo").replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${homeId || "unfiled"}/${Date.now()}-${clean}`;
  const { error } = await supabase.storage.from("homes-media").upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("homes-media").getPublicUrl(path);
  return data.publicUrl;
}
