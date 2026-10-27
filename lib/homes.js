// ── HOMES FACADE (read) ──────────────────────────────────────────────────────
// Listings, the shared source of truth. Reads the Supabase `homes` (+ nested
// `home_types`) when SUPABASE_ENABLED, else the localStorage prototype stub.
// COUNTIES / STATUS_LABEL are re-exported from the stub. Writes live in
// lib/homesAdmin.js (staff-only).
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/homes";

export const COUNTIES = stub.COUNTIES;
export const STATUS_LABEL = stub.STATUS_LABEL;
export const PUBLIC_STATUSES = stub.PUBLIC_STATUSES;
export const isPublic = stub.isPublic;

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

// DB row (+ home_types + units) → app Home shape (camelCase).
export function fromRow(row) {
  const num = (v) => (v != null ? Number(v) : undefined);
  // UNIT TYPES — the marketing records the website reads (beds / size / advertised
  // rent+option / N available). No occupier or valuation here anymore; those are
  // per individual unit below.
  const types = (row.home_types || [])
    .slice()
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map((t) => ({
      id: t.id,
      name: t.name,
      spec: t.spec,
      beds: t.beds || undefined,
      propertyType: t.property_type || undefined,
      sizeSqm: num(t.size_sqm),
      status: t.status || undefined,
      remaining: t.remaining || undefined,
      availableCount: num(t.available_count),
      image: t.image || undefined,
      gallery: t.gallery && t.gallery.length ? t.gallery : t.image ? [t.image] : [],
      rent: num(t.rent),
      option: num(t.option),
      note: t.note || undefined,
    }));
  // INDIVIDUAL UNITS — the private per-physical-unit breakdown (Unit 1, Unit 2 …):
  // occupier, status, per-unit rent/option and confidential valuations. Each is
  // "1 of" a unit type; homeTypeKey links to a type's id so the editor dropdown
  // can match, and survives this session's add/reorder of types.
  const units = (row.units || [])
    .slice()
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map((u) => ({
      id: u.id,
      label: u.label || "",
      homeTypeKey: u.home_type_id || "",
      occupier: u.occupier || "",
      occupierProfileId: u.occupier_profile_id || "",
      status: u.status || "available",
      rent: num(u.rent),
      option: num(u.option),
      currentValue: num(u.current_value),
      projectedValue: num(u.projected_value),
    }));
  return {
    id: row.id,
    name: row.name,
    town: row.town,
    county: row.county,
    propertyType: row.property_type,
    beds: row.beds,
    baths: row.baths,
    sizeSqm: row.size_sqm,
    ber: row.ber,
    monthly: num(row.monthly),
    price: num(row.price),
    setupFee: num(row.setup_fee),
    option: num(row.option),
    term: row.term,
    status: row.status,
    remaining: row.remaining || undefined,
    availableFrom: row.available_from || undefined,
    tone: row.tone,
    photo: row.photo,
    gallery: row.gallery || [],
    features: row.features || [],
    types,
    units,
    blurb: row.blurb,
    placeholder: !!row.placeholder,
  };
}

export async function getHomes() {
  if (!SUPABASE_ENABLED) return stub.getHomes();
  const supabase = await sb();
  const { data } = await supabase
    .from("homes")
    .select("*, home_types(*)")
    .order("created_at", { ascending: true });
  return (data || []).map(fromRow);
}

export async function getHome(id) {
  if (!SUPABASE_ENABLED) return stub.getHome(id);
  const supabase = await sb();
  const { data } = await supabase
    .from("homes")
    .select("*, home_types(*), units(*)")
    .eq("id", id)
    .maybeSingle();
  return data ? fromRow(data) : null;
}
