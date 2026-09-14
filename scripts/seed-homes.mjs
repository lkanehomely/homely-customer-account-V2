// Seed the Supabase `homes` + `home_types` tables from the prototype's 7
// listings (lib/data/homes.js). Idempotent (upsert). Run once after migrations.
//
//   node --env-file=.env.local scripts/seed-homes.mjs
//
// Requires NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local
// (the service-role key bypasses RLS so the script can write listings).
import { createClient } from "@supabase/supabase-js";
import { getHomes } from "../lib/data/homes.js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  console.error("Run: node --env-file=.env.local scripts/seed-homes.mjs");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

const homes = await getHomes();
let ok = 0;
for (const h of homes) {
  const row = {
    id: h.id, name: h.name, town: h.town, county: h.county,
    property_type: h.propertyType, beds: h.beds, baths: h.baths,
    size_sqm: h.sizeSqm, ber: h.ber, monthly: h.monthly, price: h.price,
    setup_fee: h.setupFee, term: h.term, status: h.status,
    remaining: h.remaining ?? null, available_from: h.availableFrom ?? null,
    tone: h.tone, photo: h.photo, gallery: h.gallery ?? [],
    features: h.features ?? [], blurb: h.blurb,
  };
  const { error } = await supabase.from("homes").upsert(row);
  if (error) { console.error(`✗ ${h.id}:`, error.message); continue; }

  // Replace this home's types.
  await supabase.from("home_types").delete().eq("home_id", h.id);
  if (h.types?.length) {
    const types = h.types.map((t, i) => ({
      home_id: h.id, name: t.name, spec: t.spec,
      rent: t.rent ?? null, option: t.option ?? null, note: t.note ?? null, sort: i,
    }));
    const { error: te } = await supabase.from("home_types").insert(types);
    if (te) console.error(`✗ ${h.id} types:`, te.message);
  }
  ok++;
  console.log(`✓ ${h.id}`);
}
console.log(`\nSeeded ${ok}/${homes.length} homes.`);
process.exit(0);
