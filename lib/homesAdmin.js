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

// Upsert a home and replace its types.
export async function saveHome(h) {
  const supabase = await sb();
  const { error } = await supabase.from("homes").upsert(toRow(h));
  if (error) throw new Error(error.message);

  // Deleting the home_types rows cascade-deletes their home_type_values too, so
  // the confidential per-unit valuations are rewritten from the form each save.
  await supabase.from("home_types").delete().eq("home_id", h.id);
  const num = (v) => (v === "" || v == null ? null : Number(v));
  const src = (h.types || []).filter((t) => t.name || t.spec || t.beds || t.propertyType);
  const rows = src.map((t, i) => ({
    home_id: h.id,
    name: t.name || null,
    spec: t.spec || null,
    beds: t.beds || null,
    property_type: t.propertyType || null,
    size_sqm: num(t.sizeSqm),
    status: t.status || "available",
    remaining: t.remaining || null,
    available_count: num(t.availableCount),
    // gallery holds this unit's photos; keep `image` as the cover for back-compat.
    gallery: t.gallery && t.gallery.length ? t.gallery : t.image ? [t.image] : [],
    image: (t.gallery && t.gallery[0]) || t.image || null,
    rent: num(t.rent),
    option: num(t.option),
    note: t.note || null,
    occupier: t.occupier || null,
    sort: i,
  }));
  if (rows.length) {
    // Reinserting returns the new ids; map them back to each unit by `sort` so we
    // can attach the confidential current/projected values (separate table —
    // never on the public-readable home_types).
    const { data: inserted, error: te } = await supabase.from("home_types").insert(rows).select("id, sort");
    if (te) throw new Error(te.message);
    const idBySort = new Map((inserted || []).map((r) => [r.sort, r.id]));
    const valueRows = src
      .map((t, i) => ({
        home_type_id: idBySort.get(i),
        current_value: num(t.currentValue),
        projected_value: num(t.projectedValue),
      }))
      .filter((v) => v.home_type_id && (v.current_value != null || v.projected_value != null));
    if (valueRows.length) {
      const { error: ve } = await supabase.from("home_type_values").insert(valueRows);
      if (ve) throw new Error(ve.message);
    }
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
