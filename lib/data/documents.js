// ── BACKEND SEAM: DOCUMENTS ──────────────────────────────────────────────────
// The document checklist and the customer's per-item status. Ported from the
// approved prototype. Today uploads are simulated in the UI and status lives in
// React state seeded by getDocStatus(); later, back each item with real file
// storage (e.g. signed uploads to S3/Supabase) and a reviewer workflow.

/**
 * item.kind: "choice" (branching question) | "upload" | "multi" (several files)
 *            | "pending" (placeholder, nothing to do yet)
 * item.template: true → we provide a template to download/fill
 */
export const SECTIONS = [
  {
    id: "a",
    title: "About your income",
    blurb: "Your answer decides what else we need from you.",
    items: [
      {
        id: "employment",
        kind: "choice",
        name: "Are you self-employed, a sole trader, or a director or 25%+ shareholder of any business?",
        options: [
          { v: "paye", label: "No — PAYE only" },
          { v: "business", label: "Yes — I have business interests" },
        ],
      },
    ],
  },
  {
    id: "b",
    title: "Identity and finances",
    items: [
      { id: "passport", kind: "upload", name: "Passport", hint: "The photo page" },
      {
        id: "pps",
        kind: "upload",
        name: "PPS number confirmation",
        hint: "Any Revenue or Welfare letter showing your number",
      },
      {
        id: "rtw",
        kind: "upload",
        conditional: true, // only required for non-EU/EEA citizens
        name: "Right to work or residency",
        hint: "Only if you're not an EU or EEA citizen",
      },
      { id: "payslips", kind: "multi", name: "Payslips", hint: "Your last six" },
      {
        id: "eds",
        kind: "upload",
        name: "Employee detail summary",
        hint: "Download it from revenue.ie — we'll show you where",
      },
      {
        id: "bank",
        kind: "multi",
        name: "Bank statements",
        hint: "Last six months, every current account",
      },
      {
        id: "ccr",
        kind: "upload",
        name: "Credit report",
        hint: "Free from the Central Credit Register",
        lead: "This one takes a few days to arrive. Request it now and come back to it.",
      },
      {
        id: "assets",
        kind: "upload",
        template: true,
        name: "Assets and liabilities",
        hint: "What you own and what you owe",
      },
      {
        id: "funds",
        kind: "upload",
        name: "Evidence of your initial payment",
        hint: "Where the money is coming from",
      },
      {
        id: "solicitor",
        kind: "upload",
        template: true,
        name: "Your solicitor",
        hint: "Name, firm and contact details",
      },
      {
        id: "dependents",
        kind: "upload",
        template: true,
        name: "Dependents",
        hint: "How many, and their ages",
      },
      {
        id: "statement",
        kind: "upload",
        name: "Your personal statement",
        hint: "A page or two about you, in your own words",
      },
    ],
  },
  {
    id: "c",
    title: "Disclosures",
    items: [
      {
        id: "commitments",
        kind: "upload",
        template: true,
        name: "Financial commitments",
        hint: "Loans, cards, and anything else you repay monthly",
      },
      {
        id: "history",
        kind: "upload",
        template: true,
        name: "Property history",
        hint: "Anything you've owned, rented or applied for",
      },
    ],
  },
];

export const BUSINESS_SECTION = {
  id: "d",
  title: "Your business",
  blurb: "Because you told us you have business interests.",
  items: [
    {
      id: "biz",
      kind: "pending",
      name: "Business documents",
      hint: "We'll confirm exactly what's needed and add it here",
    },
  ],
};

export const CONSENTS = [
  "I consent to Homely sharing my documentation with its legal advisors, lending partners and the property vendor, solely to assess my application, in line with Irish GDPR obligations.",
  "I confirm that everything I've provided is true, accurate and complete to the best of my knowledge.",
  "I understand that this assessment is not a guarantee of acceptance, and that final terms are subject to legal agreement.",
];

export const STATUS_META = {
  needed: { label: "Not sent", tone: "muted" },
  uploading: { label: "Sending", tone: "info" },
  review: { label: "Being checked", tone: "info" },
  accepted: { label: "Accepted", tone: "ok" },
  rejected: { label: "Needs redoing", tone: "danger" },
};

export const ALL_ITEMS = SECTIONS.reduce(
  (acc, sec) => acc.concat(sec.items.filter((i) => i.kind !== "choice")),
  []
);
export const TOTAL_ITEMS = ALL_ITEMS.length;

// Genuinely-required items = everything that isn't conditional (conditional
// items, e.g. proof of right to work, only apply to some applicants). Progress
// counts and the "do this next" nudge are based on these.
export const REQUIRED_ITEMS = ALL_ITEMS.filter((i) => !i.conditional);
export const REQUIRED_TOTAL = REQUIRED_ITEMS.length;

// Sample starting point for the signed-in customer: a partly-done application.
export function defaultDocStatus() {
  const out = {};
  ALL_ITEMS.forEach((i) => (out[i.id] = "needed"));
  out.passport = "accepted";
  out.pps = "accepted";
  out.payslips = "accepted";
  out.eds = "accepted";
  out.bank = "rejected";
  return out;
}

export async function getDocStatus() {
  return readDocStatus();
}

// ── Persistence ──────────────────────────────────────────────────────────────
// Document status persists per-device (localStorage) so uploads carry across the
// app — the apply gate can read whether everything is in. Later, back this with
// the real per-user document store.
const DOC_KEY = "homely.docStatus";

export function readDocStatus() {
  if (typeof window === "undefined") return defaultDocStatus();
  try {
    const raw = window.localStorage.getItem(DOC_KEY);
    if (raw) return { ...defaultDocStatus(), ...JSON.parse(raw) };
  } catch {}
  return defaultDocStatus();
}

export function writeDocStatus(map) {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(DOC_KEY, JSON.stringify(map)); } catch {}
  }
}

// Are all genuinely-required documents accepted? (Conditional items excluded.)
export function documentsComplete() {
  const s = readDocStatus();
  return REQUIRED_ITEMS.every((i) => s[i.id] === "accepted");
}

export function documentsProgress() {
  const s = readDocStatus();
  const done = REQUIRED_ITEMS.filter((i) => s[i.id] === "accepted").length;
  return { done, total: REQUIRED_TOTAL };
}
