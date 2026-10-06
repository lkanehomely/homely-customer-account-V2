// Local-first "mark payment as paid" overlay for the partner portal.
// Per-viewer state in localStorage, keyed by payment id. Prep for a future
// Xero/bank-feed integration that will reconcile automatically; until then,
// partners can mark payments they've received themselves so their view
// matches the real world even while Homely's reconciliation lags.
//
// Shape in localStorage:
//   { "payment-id-1": { paid: true, markedAt: "2026-10-06T12:34:00Z" }, ... }

const KEY = "homely.partner.paymentsPaid.v1";

function read() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(window.localStorage.getItem(KEY) || "{}") || {}; }
  catch { return {}; }
}
function write(obj) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(KEY, JSON.stringify(obj)); } catch {}
}

export function isMarkedPaid(paymentId) {
  if (!paymentId) return false;
  return !!read()[paymentId]?.paid;
}

export function markPaid(paymentId, paid) {
  const s = read();
  if (paid) s[paymentId] = { paid: true, markedAt: new Date().toISOString() };
  else delete s[paymentId];
  write(s);
}

export function getAllMarks() { return read(); }

// Build a CSV string from the schedule rows. BOM-prefixed so Excel opens UTF-8
// correctly; en-IE date & number formatting handled at the call site. The
// effective status column folds the partner mark into Homely's status so the
// CSV matches what the partner sees on-screen; the extra "Marked by you"
// column preserves the audit trail.
export function paymentsToCsv(rows, { includeProperty = true } = {}) {
  const headers = ["Date", "Description", ...(includeProperty ? ["Property"] : []), "Amount (€)", "Status", "Marked by you"];
  const marks = read();
  const esc = (v) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.join(",")];
  for (const r of rows) {
    const markedPaid = !!marks[r.id]?.paid;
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
