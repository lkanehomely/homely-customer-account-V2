// ── PARTNER PORTAL — sample data (prototype / demo) ──────────────────────────
// Rich, self-contained sample portfolio so the investor/partner portal is fully
// demoable before the Supabase tables (migration 0009) are wired and real
// partners are onboarded. The facade in lib/partners.js reads the real backend
// when available and falls back to this. Shapes mirror the DB:
//   partners            → PARTNERS
//   partner_properties  → each property's `capital` + link to a home
//   milestones/payments → embedded here (config-in-code for the prototype)
//
// Money is in EUR. Percentages are 0–100. Dates are ISO (YYYY-MM-DD).

export const PARTNER_TYPE_LABEL = {
  capital: "Capital partner",
  development: "Development partner",
  investor: "Investor",
};

// The signed-in partner in demo mode (the JV's lead capital partner).
export const DEMO_PARTNER = {
  id: "clorte-capital",
  name: "Clorte Capital",
  type: "capital",
  contact: "Rónán Clorte",
  email: "ronan@clorte.ie",
  since: "2025-03-01",
  relationshipManager: "Fiona McElroy",
  rmEmail: "fiona@ownhomely.com",
};

// Admin-side directory of partners (back-office). propertyIds link a partner to
// the developments they hold. Clorte holds the full demo portfolio above; the
// others are illustrative directory entries.
export const ADMIN_PARTNERS = [
  { ...DEMO_PARTNER, propertyIds: ["clos-na-croise-ballivor", "the-bailey-naas", "hazel-mews-castletroy"], committed: 7_150_000 },
  { id: "tamzin-partners", name: "Tamzin Property Partners", type: "development", contact: "Áine Tamzin", email: "aine@tamzin.ie", since: "2025-05-12", relationshipManager: "Fiona McElroy", rmEmail: "fiona@ownhomely.com", propertyIds: ["hazel-mews-castletroy"], committed: 1_600_000 },
  { id: "framespace-clorte", name: "Framespace / Clorte JV", type: "development", contact: "Diarmuid Lynch", email: "diarmuid@framespace.ie", since: "2025-02-01", relationshipManager: "Fiona McElroy", rmEmail: "fiona@ownhomely.com", propertyIds: ["clos-na-croise-ballivor"], committed: 2_400_000 },
  { id: "ashford-capital", name: "Ashford Capital Partners", type: "investor", contact: "Grace O'Sullivan", email: "grace@ashford.ie", since: "2026-01-20", relationshipManager: "Fiona McElroy", rmEmail: "fiona@ownhomely.com", propertyIds: [], committed: 0 },
];

// Portfolio for the demo partner. Every figure is illustrative.
export const PROPERTIES = [
  {
    id: "clos-na-croise-ballivor",
    name: "Clós na Croise",
    town: "Ballivor",
    county: "Meath",
    type: "Duplex scheme",
    beds: "1–3 bed",
    units: 12,
    unitsSold: 7,
    status: "in-construction", // in-construction | fit-out | complete | handed-over | reserved
    tone: "#1FB877",
    capital: { committed: 2_400_000, deployed: 1_680_000, ownershipPct: 45, projectedYieldPct: 7.4, termMonths: 36 },
    valuation: { entry: 3_100_000, current: 3_460_000, gdv: 4_200_000 },
    applicant: { name: "Niamh Byrne", stage: "approved", progressPct: 62, moveInDate: "2026-11-15" },
    lastUpdate: "2026-09-18",
    milestones: [
      { id: "m1", label: "Land acquired & JV signed", date: "2025-04-10", status: "done" },
      { id: "m2", label: "Planning granted", date: "2025-08-22", status: "done" },
      { id: "m3", label: "Enabling works & foundations", date: "2026-01-30", status: "done" },
      { id: "m4", label: "Superstructure & envelope", date: "2026-07-15", status: "done" },
      { id: "m5", label: "First fix & services", date: "2026-10-30", status: "in-progress" },
      { id: "m6", label: "Fit-out & snagging", date: "2027-01-20", status: "upcoming" },
      { id: "m7", label: "Handover to applicants", date: "2027-03-01", status: "upcoming" },
    ],
    payments: [
      { id: "p1", date: "2025-04-15", label: "Initial capital drawdown", kind: "drawdown", amount: 720_000, status: "paid" },
      { id: "p2", date: "2025-10-01", label: "Construction drawdown 1", kind: "drawdown", amount: 480_000, status: "paid" },
      { id: "p3", date: "2026-04-01", label: "Construction drawdown 2", kind: "drawdown", amount: 480_000, status: "paid" },
      { id: "p4", date: "2026-06-30", label: "Q2 rental distribution", kind: "distribution", amount: 28_400, status: "paid" },
      { id: "p5", date: "2026-09-30", label: "Q3 rental distribution", kind: "distribution", amount: 31_200, status: "due" },
      { id: "p6", date: "2026-12-15", label: "Construction drawdown 3", kind: "drawdown", amount: 360_000, status: "scheduled" },
    ],
  },
  {
    id: "the-bailey-naas",
    name: "The Bailey",
    town: "Naas",
    county: "Kildare",
    type: "Own-door apartments",
    beds: "1–2 bed",
    units: 18,
    unitsSold: 18,
    status: "handed-over",
    tone: "#2E6BB8",
    capital: { committed: 3_150_000, deployed: 3_150_000, ownershipPct: 38, projectedYieldPct: 6.8, termMonths: 48 },
    valuation: { entry: 5_050_000, current: 5_620_000, gdv: 6_100_000 },
    applicant: { name: "Sarah & Tom Kelly", stage: "moved-in", progressPct: 100, moveInDate: "2025-11-01" },
    lastUpdate: "2026-09-05",
    milestones: [
      { id: "m1", label: "Land acquired & JV signed", date: "2024-02-01", status: "done" },
      { id: "m2", label: "Planning granted", date: "2024-05-18", status: "done" },
      { id: "m3", label: "Construction complete", date: "2025-08-30", status: "done" },
      { id: "m4", label: "Handover to applicants", date: "2025-11-01", status: "done" },
      { id: "m5", label: "Stabilised & tenanted", date: "2026-01-15", status: "done" },
    ],
    payments: [
      { id: "p1", date: "2024-02-10", label: "Initial capital drawdown", kind: "drawdown", amount: 1_575_000, status: "paid" },
      { id: "p2", date: "2024-09-01", label: "Construction drawdown", kind: "drawdown", amount: 1_575_000, status: "paid" },
      { id: "p3", date: "2026-03-31", label: "Q1 rental distribution", kind: "distribution", amount: 44_600, status: "paid" },
      { id: "p4", date: "2026-06-30", label: "Q2 rental distribution", kind: "distribution", amount: 45_100, status: "paid" },
      { id: "p5", date: "2026-09-30", label: "Q3 rental distribution", kind: "distribution", amount: 45_900, status: "due" },
    ],
  },
  {
    id: "hazel-mews-castletroy",
    name: "Hazel Mews",
    town: "Castletroy",
    county: "Limerick",
    type: "Terraced houses",
    beds: "3 bed",
    units: 8,
    unitsSold: 3,
    status: "fit-out",
    tone: "#B7791F",
    capital: { committed: 1_600_000, deployed: 1_040_000, ownershipPct: 50, projectedYieldPct: 8.1, termMonths: 30 },
    valuation: { entry: 2_050_000, current: 2_180_000, gdv: 2_640_000 },
    applicant: { name: "Liam Walsh", stage: "approved", progressPct: 48, moveInDate: "2027-02-01" },
    lastUpdate: "2026-09-12",
    milestones: [
      { id: "m1", label: "Land acquired & JV signed", date: "2025-06-01", status: "done" },
      { id: "m2", label: "Planning granted", date: "2025-11-10", status: "done" },
      { id: "m3", label: "Foundations & superstructure", date: "2026-06-01", status: "done" },
      { id: "m4", label: "Fit-out & M&E", date: "2026-11-30", status: "in-progress" },
      { id: "m5", label: "Snagging & BER certification", date: "2027-01-15", status: "upcoming" },
      { id: "m6", label: "Handover to applicants", date: "2027-02-15", status: "upcoming" },
    ],
    payments: [
      { id: "p1", date: "2025-06-10", label: "Initial capital drawdown", kind: "drawdown", amount: 520_000, status: "paid" },
      { id: "p2", date: "2026-01-15", label: "Construction drawdown 1", kind: "drawdown", amount: 520_000, status: "paid" },
      { id: "p3", date: "2026-11-01", label: "Construction drawdown 2", kind: "drawdown", amount: 340_000, status: "scheduled" },
      { id: "p4", date: "2027-02-15", label: "Completion drawdown", kind: "drawdown", amount: 220_000, status: "scheduled" },
    ],
  },
];

// Documents / reports the partner can access (portfolio-level + per-property).
export const DOCUMENTS = [
  { id: "d1", title: "JV Partnership Agreement — Clorte Capital", category: "Legal", date: "2025-03-01", propertyId: null, size: "1.2 MB" },
  { id: "d2", title: "Q3 2026 Portfolio Report", category: "Reports", date: "2026-09-30", propertyId: null, size: "3.4 MB" },
  { id: "d3", title: "Clós na Croise — Development Appraisal", category: "Appraisals", date: "2025-04-05", propertyId: "clos-na-croise-ballivor", size: "2.1 MB" },
  { id: "d4", title: "Clós na Croise — Q3 Construction Update", category: "Construction", date: "2026-09-18", propertyId: "clos-na-croise-ballivor", size: "5.8 MB" },
  { id: "d5", title: "The Bailey — Handover & Stabilisation Report", category: "Reports", date: "2026-01-20", propertyId: "the-bailey-naas", size: "2.7 MB" },
  { id: "d6", title: "Hazel Mews — Fit-out Progress Pack", category: "Construction", date: "2026-09-12", propertyId: "hazel-mews-castletroy", size: "4.3 MB" },
];

// Recent portfolio activity (dashboard feed).
export const ACTIVITY = [
  { id: "a1", date: "2026-09-30", type: "distribution", text: "Q3 rental distribution of €31,200 issued for Clós na Croise." },
  { id: "a2", date: "2026-09-18", type: "milestone", text: "Clós na Croise reached first fix & services." },
  { id: "a3", date: "2026-09-12", type: "report", text: "Hazel Mews fit-out progress pack uploaded." },
  { id: "a4", date: "2026-09-05", type: "applicant", text: "Sarah & Tom Kelly (The Bailey) confirmed as fully moved in." },
  { id: "a5", date: "2026-08-22", type: "milestone", text: "Hazel Mews superstructure signed off by the engineer." },
];

export const STATUS_META = {
  "in-construction": { label: "In construction", tone: "info" },
  "fit-out": { label: "Fit-out", tone: "amber" },
  "complete": { label: "Complete", tone: "navy" },
  "handed-over": { label: "Handed over", tone: "green" },
  "reserved": { label: "Reserved", tone: "muted" },
};

export const APPLICANT_STAGE_LABEL = {
  preparing: "Preparing",
  approved: "Approved",
  "moved-in": "Moved in",
  purchased: "Purchased",
};

// ── Derivations ──────────────────────────────────────────────────────────────
export function portfolioKpis(properties = PROPERTIES) {
  const committed = sum(properties.map((p) => p.capital.committed));
  const deployed = sum(properties.map((p) => p.capital.deployed));
  const currentValue = sum(properties.map((p) => p.valuation.current * (p.capital.ownershipPct / 100)));
  const entryValue = sum(properties.map((p) => p.valuation.entry * (p.capital.ownershipPct / 100)));
  const active = properties.filter((p) => p.status !== "handed-over").length;
  const unitsInProgress = sum(properties.filter((p) => p.status !== "handed-over").map((p) => p.units));
  const ytdDistributions = sum(
    properties.flatMap((p) => p.payments)
      .filter((pay) => pay.kind === "distribution" && pay.status === "paid" && pay.date >= "2026-01-01")
      .map((pay) => pay.amount)
  );
  const blendedYield = properties.length
    ? properties.reduce((a, p) => a + p.capital.projectedYieldPct * p.capital.committed, 0) / (committed || 1)
    : 0;
  const gain = entryValue ? ((currentValue - entryValue) / entryValue) * 100 : 0;
  return { committed, deployed, currentValue, active, propertiesCount: properties.length, unitsInProgress, ytdDistributions, blendedYield, gain };
}

export function allPayments(properties = PROPERTIES) {
  return properties
    .flatMap((p) => p.payments.map((pay) => ({ ...pay, propertyId: p.id, propertyName: p.name })))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function upcomingMilestones(properties = PROPERTIES, limit = 5) {
  return properties
    .flatMap((p) => p.milestones.map((m) => ({ ...m, propertyId: p.id, propertyName: p.name })))
    .filter((m) => m.status !== "done")
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, limit);
}

export function getProperty(id, properties = PROPERTIES) {
  return properties.find((p) => p.id === id) || null;
}

export function milestoneProgress(property) {
  const done = property.milestones.filter((m) => m.status === "done").length;
  return Math.round((done / property.milestones.length) * 100);
}

function sum(arr) {
  return arr.reduce((a, b) => a + (Number(b) || 0), 0);
}
