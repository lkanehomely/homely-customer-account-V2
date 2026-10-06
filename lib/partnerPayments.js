// Partner "I've received this" overlay — Supabase-backed when available, with
// a localStorage shim behind it for same-session responsiveness and for the
// demo mode (SUPABASE not enabled, staff preview).
//
// Flow:
//   - `hydrateMarks()` on page load pulls the authoritative set from the
//     payment schedule itself (partner_marked_paid_at populated or null).
//   - `isMarkedPaid()` is a sync read of a passed-in Set — cheap during render.
//   - `markPaid()` writes through to Supabase via set_partner_payment_mark()
//     RPC (SECURITY DEFINER gates column-level access), updates the shim, and
//     returns the new state so callers can refresh UI.
//
// The Set-based API means pages do one fetch per load, render against the
// Set, and get optimistic updates on toggle. No per-row async in the table.

import { SUPABASE_ENABLED } from "@/lib/supabase/env";

const KEY = "homely.partner.paymentsPaid.v1";

async function sb() {
  const { createClient } = await import("@/lib/supabase/client");
  return createClient();
}

function readLocal() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(window.localStorage.getItem(KEY) || "{}") || {}; }
  catch { return {}; }
}
function writeLocal(obj) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(KEY, JSON.stringify(obj)); } catch {}
}

// Build a Set of payment ids the partner has marked paid, from the schedule
// rows already loaded by getPartnerContext() (which selects * on
// partner_payments, so partner_marked_paid_at comes along). Falls back to
// localStorage when SUPABASE isn't enabled (demo mode).
export function marksFromProperties(properties) {
  const set = new Set();
  if (SUPABASE_ENABLED) {
    for (const p of properties || []) {
      for (const s of p.paymentSchedule || []) {
        if (s.markedPaidAt) set.add(s.id);
      }
    }
  } else {
    const stored = readLocal();
    for (const id of Object.keys(stored)) if (stored[id]?.paid) set.add(id);
  }
  return set;
}

export function isMarkedPaid(id, marks) {
  if (marks instanceof Set) return marks.has(id);
  // Legacy sync fallback for callers that haven't been migrated.
  return !!readLocal()[id]?.paid;
}

// Toggle the mark. Returns the new boolean so callers can update local state.
// When SUPABASE_ENABLED we round-trip via the SECURITY DEFINER RPC; otherwise
// localStorage is the source of truth (demo mode).
export async function markPaid(id, marked) {
  if (SUPABASE_ENABLED) {
    try {
      const supabase = await sb();
      const { error } = await supabase.rpc("set_partner_payment_mark", { payment_id: id, marked });
      if (error) throw error;
      // Mirror into localStorage so a quick re-render before the next
      // getPartnerContext() refresh keeps the UI in sync.
      const s = readLocal();
      if (marked) s[id] = { paid: true, markedAt: new Date().toISOString() };
      else delete s[id];
      writeLocal(s);
      return marked;
    } catch (e) {
      // Surface silently; the toggle button simply won't flip.
      console.warn("set_partner_payment_mark failed", e?.message || e);
      return !marked;
    }
  }
  const s = readLocal();
  if (marked) s[id] = { paid: true, markedAt: new Date().toISOString() };
  else delete s[id];
  writeLocal(s);
  return marked;
}

// Build a CSV string from the schedule rows. BOM-prefixed so Excel opens UTF-8
// correctly; en-IE date & number formatting handled at the call site. The
// effective status column folds the partner mark into Homely's status so the
// CSV matches what the partner sees on-screen.
export function paymentsToCsv(rows, { includeProperty = true, marks } = {}) {
  const headers = ["Date", "Description", ...(includeProperty ? ["Property"] : []), "Amount (€)", "Status", "Marked by you"];
  const set = marks instanceof Set ? marks : null;
  const legacy = set ? null : readLocal(); // only used in demo mode
  const esc = (v) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(",")];
  for (const r of rows) {
    const markedPaid = set ? set.has(r.id) : !!legacy?.[r.id]?.paid;
    const effective = markedPaid ? "received" : (r.status || "");
    const cols = [
      r.date || "",
      r.label || "",
      ...(includeProperty ? [r.propertyName || ""] : []),
      typeof r.amount === "number" ? r.amount.toFixed(2) : "",
      effective,
      markedPaid ? "yes" : "no",
    ];
    lines.push(cols.map(esc).join(","));
  }
  return "﻿" + lines.join("\n");
}

export function downloadCsv(filename, csv) {
  if (typeof window === "undefined") return;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
