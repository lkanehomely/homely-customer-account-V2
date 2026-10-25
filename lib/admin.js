// ── ADMIN / BACK-OFFICE FACADE ───────────────────────────────────────────────
// Staff view of customers. On the real backend these are queries/writes over the
// SAME tables the customer account reads, gated to staff by RLS, the real
// version of the stub's faked `live` flag. When SUPABASE_ENABLED is off it
// delegates to the localStorage prototype (lib/data/admin.js) unchanged.
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import * as stub from "@/lib/data/admin";
import { REQUIRED_ITEMS, REQUIRED_TOTAL, reviewDocument } from "@/lib/documents";
import { readDocStatus, writeDocStatus } from "@/lib/data/documents";

// Build a per-item doc-status map for a stub customer: the live customer uses the
// real shared store; demo customers use a stored per-item map, else synthesize
// one from their starting counter (first N accepted).
function stubDocMap(c) {
  if (c.live) return readDocStatus();
  if (c.docStatus) return c.docStatus;
  const map = {};
  REQUIRED_ITEMS.forEach((it, i) => { map[it.id] = i < (c.docs?.done || 0) ? "accepted" : "needed"; });
  return map;
}

export const STAGE_TONE = stub.STAGE_TONE;

// customerCtx stays pure (used to check stage preconditions).
export function customerCtx(c) {
  return {
    docsComplete: c.docs.done >= c.docs.total,
    assignedProperty: !!c.assignedHomeId || !!c.assignedProperty,
    moveInDate: !!c.moveInDate,
    movedInBefore: c.movedInBefore,
  };
}

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

const homeLabel = (h) => (h ? `${h.name}, ${(h.town || "").split(",")[0]}`.trim().replace(/,\s*$/, "") : null);

function build(profile, lc, docRows, plan, appRow, homesById) {
  const status = {};
  REQUIRED_ITEMS.forEach((i) => { status[i.id] = "needed"; });
  (docRows || []).forEach((r) => { status[r.item_id] = r.status; });
  const done = REQUIRED_ITEMS.filter((i) => status[i.id] === "accepted").length;

  const stage = lc?.stage || "preparing";
  const assignedHome = lc?.assigned_home_id ? homesById[lc.assigned_home_id] : null;
  const appliedHome = appRow?.home_id ? homesById[appRow.home_id] : null;
  const first = profile.first_name || "";
  const last = profile.last_name || "";
  return {
    id: profile.id,
    name: `${first} ${last}`.trim() || profile.email || "Customer",
    email: profile.email || "",
    phone: profile.phone || "",
    stage,
    assignedHomeId: lc?.assigned_home_id || null,
    assignedProperty: assignedHome ? homeLabel(assignedHome) : (lc?.assigned_property_label || null),
    moveInDate: lc?.move_in_date || null,
    plan: { rent: plan?.rent ?? null, termMonths: plan?.term_months ?? null, estValue: plan?.est_value ?? null },
    income: profile.income ?? null,
    homePreference: profile.home_preference || null,
    appliedProperty: appRow ? (appliedHome ? homeLabel(appliedHome) : "A home they found") : null,
    lastActive: profile.updated_at || null,
    docs: { done, total: REQUIRED_TOTAL },
    docStatusMap: status,
    movedInBefore: ["moved-in", "purchased"].includes(stage),
    live: false,
  };
}

// Augment a stub customer with a synthesized per-item doc map + assignedHomeId
// so the shared detail-page UI works in prototype mode too.
function withStubExtras(c) {
  const map = stubDocMap(c);
  const done = REQUIRED_ITEMS.filter((it) => map[it.id] === "accepted").length;
  return { ...c, docStatusMap: map, docs: { done, total: REQUIRED_TOTAL }, assignedHomeId: c.assignedHomeId ?? null };
}

export async function getCustomers() {
  if (!SUPABASE_ENABLED) return stub.getCustomers().map(withStubExtras);
  const supabase = await sb();
  const [{ data: profiles }, { data: lcs }, { data: docs }, { data: homes }, { data: apps }, { data: plans }] = await Promise.all([
    // Customers only, staff and partners also have a profiles row (signup
    // trigger) but must not appear in the pipeline. role is mirrored from auth.
    supabase.from("profiles").select("id, first_name, last_name, email, phone, home_preference, income, updated_at, role").not("role", "in", "(staff,partner)"),
    supabase.from("customer_lifecycle").select("profile_id, stage, assigned_home_id, assigned_property_label, move_in_date"),
    supabase.from("document_status").select("profile_id, item_id, status"),
    supabase.from("homes").select("id, name, town"),
    supabase.from("applications").select("profile_id, home_id, created_at").order("created_at", { ascending: false }),
    supabase.from("plans").select("profile_id, rent, term_months, est_value"),
  ]);
  const lcById = index(lcs, "profile_id");
  const planById = index(plans, "profile_id");
  const homesById = index(homes, "id");
  const appById = index(apps, "profile_id"); // first = latest (ordered desc)
  const docsBy = group(docs, "profile_id");
  return (profiles || []).map((p) => build(p, lcById[p.id], docsBy[p.id], planById[p.id], appById[p.id], homesById));
}

export async function getCustomer(id) {
  if (!SUPABASE_ENABLED) { const c = stub.getCustomer(id); return c ? withStubExtras(c) : null; }
  const supabase = await sb();
  const [{ data: profile }, { data: lc }, { data: docs }, { data: homes }, { data: apps }, { data: plan }] = await Promise.all([
    supabase.from("profiles").select("id, first_name, last_name, email, phone, home_preference, income, updated_at").eq("id", id).maybeSingle(),
    supabase.from("customer_lifecycle").select("profile_id, stage, assigned_home_id, assigned_property_label, move_in_date").eq("profile_id", id).maybeSingle(),
    supabase.from("document_status").select("profile_id, item_id, status").eq("profile_id", id),
    supabase.from("homes").select("id, name, town"),
    supabase.from("applications").select("profile_id, home_id, created_at").eq("profile_id", id).order("created_at", { ascending: false }).limit(1),
    supabase.from("plans").select("profile_id, rent, term_months, est_value").eq("profile_id", id).maybeSingle(),
  ]);
  if (!profile) return null;
  return build(profile, lc, docs, plan, (apps || [])[0], index(homes, "id"));
}

// ── Login history (staff) ────────────────────────────────────────────────────
// Rows from public.login_events (migration 0030), written by /api/track-login.
// Returns { rows, error }: error is set when the table isn't there yet.
function describeUa(ua = "") {
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "";
  return [browser, os].filter(Boolean).join(" on ") || "unknown device";
}

export async function getLoginEvents(limit = 200) {
  if (!SUPABASE_ENABLED) return { rows: [], error: null };
  const supabase = await sb();
  const { data, error } = await supabase
    .from("login_events")
    .select("id, user_id, session_id, email, role, method, ip, user_agent, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return { rows: [], error: error.message };
  const ids = [...new Set((data || []).map((r) => r.user_id))];
  const { data: profiles } = ids.length
    ? await supabase.from("profiles").select("id, first_name, last_name, email").in("id", ids)
    : { data: [] };
  const byId = index(profiles, "id");
  const rows = (data || []).map((r) => {
    const p = byId[r.user_id];
    const name = p ? `${p.first_name || ""} ${p.last_name || ""}`.trim() : "";
    return { ...r, name: name || r.email || "Unknown", email: r.email || p?.email || "", device: describeUa(r.user_agent) };
  });
  return { rows, error: null };
}

// Latest login per user: { [user_id]: iso }. Empty when the table isn't there.
export async function getLastLogins() {
  if (!SUPABASE_ENABLED) return {};
  const supabase = await sb();
  const { data, error } = await supabase
    .from("login_events")
    .select("user_id, created_at")
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) return {};
  const out = {};
  (data || []).forEach((r) => { if (!out[r.user_id]) out[r.user_id] = r.created_at; });
  return out;
}

// ── Mutations (staff) ────────────────────────────────────────────────────────
export async function setCustomerStage(id, stage) {
  if (!SUPABASE_ENABLED) return stub.setCustomerStage(id, stage);
  const supabase = await sb();
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.from("customer_lifecycle").update({ stage, updated_by: user?.id, updated_at: new Date().toISOString() }).eq("profile_id", id);
  if (error) throw new Error(error.message);
}

// homeId → a catalogue home; label → the display label (catalogue label, or a
// free address for a home the customer chose themselves, when homeId is null).
export async function assignProperty(id, homeId, label = null) {
  if (!SUPABASE_ENABLED) { stub.patch(id, { assignedHomeId: homeId || null, assignedProperty: label || null }); return; }
  const supabase = await sb();
  const { error } = await supabase
    .from("customer_lifecycle")
    .update({ assigned_home_id: homeId || null, assigned_property_label: homeId ? null : (label || null) })
    .eq("profile_id", id);
  if (error) throw new Error(error.message);
}

export async function setMoveIn(id, date) {
  if (!SUPABASE_ENABLED) { stub.patch(id, { moveInDate: date || null }); return; }
  const supabase = await sb();
  const { error } = await supabase.from("customer_lifecycle").update({ move_in_date: date || null }).eq("profile_id", id);
  if (error) throw new Error(error.message);
}

export async function setPlan(id, patchObj) {
  if (!SUPABASE_ENABLED) { stub.patch(id, { plan: patchObj }); return; }
  const supabase = await sb();
  const row = { profile_id: id };
  if ("rent" in patchObj) row.rent = patchObj.rent;
  if ("termMonths" in patchObj) row.term_months = patchObj.termMonths;
  if ("estValue" in patchObj) row.est_value = patchObj.estValue;
  const { error } = await supabase.from("plans").upsert(row, { onConflict: "profile_id" });
  if (error) throw new Error(error.message);
}

// Per-item document review. Real → document_status; stub → advance the demo
// counter (kept simple for sample rows).
export async function reviewCustomerDoc(id, itemId, status) {
  if (!SUPABASE_ENABLED) {
    const c = stub.getCustomer(id);
    if (c?.live) {
      // Write the real shared store so it reflects in the customer's account too.
      const m = { ...readDocStatus(), [itemId]: status };
      writeDocStatus(m);
    } else {
      const m = { ...stubDocMap(c || {}), [itemId]: status };
      stub.patch(id, { docStatus: m });
    }
    return;
  }
  await reviewDocument(id, itemId, status);
}

// Messages removed 2026-10-05, the in-app thread was dropped (hard to staff);
// customers now reach the team via <ContactTeam /> (email + Pipedrive scheduler).

// ── Add a customer + email them a magic link ─────────────────────────────────
// Staff create a customer from the back-office; Supabase emails a magic link
// that signs them into their account. Uses the OTP flow with shouldCreateUser,
// so the account is created on send (no service-role key needed) and the person
// appears in the pipeline. Re-running for an existing email just resends the
// link. Name is stored as user metadata (shown in their account greeting).
export async function inviteCustomer({ firstName = "", lastName = "", email } = {}) {
  const clean = (email || "").trim().toLowerCase();
  if (!clean || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (!SUPABASE_ENABLED) return { ok: true, simulated: true };
  const supabase = await sb();
  // Land on the /auth/confirm callback, which completes the link and drops them
  // into their account (see app/auth/confirm/route.js). new_user=1 tells the
  // account to nudge them to set a password.
  const emailRedirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/confirm?next=${encodeURIComponent("/account?new_user=1")}`
      : undefined;
  const { error } = await supabase.auth.signInWithOtp({
    email: clean,
    options: {
      shouldCreateUser: true,
      data: { first_name: firstName.trim(), last_name: lastName.trim() },
      emailRedirectTo,
    },
  });
  return { ok: !error, error: error?.message || null };
}

// helpers
function index(rows, key) {
  const m = {};
  (rows || []).forEach((r) => { if (!(r[key] in m)) m[r[key]] = r; });
  return m;
}
function group(rows, key) {
  const m = {};
  (rows || []).forEach((r) => { (m[r[key]] = m[r[key]] || []).push(r); });
  return m;
}
