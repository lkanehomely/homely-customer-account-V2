// ── PARTNER PORTAL, sample data (prototype / demo / staff preview) ──────────
// The partner is an investor who owns rent-to-own homes in the Homely programme.
// An occupier pays monthly rent + a monthly option fee (plus an upfront payment);
// the partner receives that contracted income and holds the asset as it grows
// toward the occupier's purchase option. No drawdowns/development finance, that
// isn't part of the Homely model.
//
// Money is EUR. Percentages are 0–100. Dates are ISO (YYYY-MM-DD). "Today" for
// the sample is 2026-09-22, so schedule statuses read believably.

export const PARTNER_TYPE_LABEL = {
  development: "Development Partner",
  institutional: "Institutional Investor Partner",
  investor: "Private Investor Partner",
  capital: "Development Partner", // legacy alias, existing rows migrate to 'development'
};

// Document categories, one tab each in Reports & Documents (fixed order).
export const DOC_CATEGORIES = [
  "Tenancy Agreements",
  "Purchase Option Agreements",
  "Side Letters",
  "Homely Platform Services Agreements",
  "BER Certs",
  "Valuations",
  "Other documents",
];

export const STATUS_META = {
  occupied:  { label: "Occupied",  tone: "green" },
  reserved:  { label: "Reserved",  tone: "amber" },
  purchased: { label: "Purchased", tone: "info" },
  available: { label: "Available", tone: "muted" },
};

export const MILESTONE_TYPE_LABEL = {
  tenancy: "Tenancy start",
  "move-in": "Move-in",
  valuation: "Valuation",
  option: "Option window",
  purchase: "Purchase",
};

const NOW = new Date("2026-09-22");

export const DEMO_PARTNER = {
  id: "acme-capital",
  name: "Acme Capital",
  type: "development",
  contact: "Alex Carter",
  email: "alex@acmecapital.ie",
  company: "Acme Capital Partners Ltd",
  companyReg: "IE 678421",
  address: "14 Fitzwilliam Square, Dublin 2, D02 XY45",
  phone: "+353 1 442 8890",
  since: "2025-03-01",
  relationshipManager: "Fiona McElroy",
  rmEmail: "fiona@ownhomely.com",
};

// Admin-side directory (back-office list). One demo partner for the live product.
export const ADMIN_PARTNERS = [
  { ...DEMO_PARTNER, propertyIds: ["clos-na-croise", "the-bailey", "hazel-mews", "riverside-manor"] },
];

// The demo partner's portfolio. Photos reuse the real listing images.
const BASE_PROPERTIES = [
  {
    id: "clos-na-croise", name: "Clós na Croise", town: "Ballivor", county: "Meath", type: "Duplex",
    beds: "3 bed", photo: "/homes/clos-na-croise.jpg", status: "occupied", occupier: "Niamh Byrne",
    monthlyRent: 1850, monthlyOptionFee: 350, upfrontPayment: 12000,
    incomeToDate: 34200, expectedIncome: 117600, currentValue: 312000, projectedValue: 360000, yieldPct: 7.4,
    termMonths: 48, startDate: "2025-11-01", lastUpdate: "2026-09-18",
    milestones: [
      { id: "m1", type: "tenancy", label: "Tenancy commenced", date: "2025-11-01", status: "done" },
      { id: "m2", type: "move-in", label: "Occupier moved in", date: "2025-11-15", status: "done" },
      { id: "m3", type: "valuation", label: "Year-1 valuation", date: "2026-11-01", status: "upcoming" },
      { id: "m4", type: "option", label: "Purchase-option window opens", date: "2028-05-01", status: "upcoming" },
      { id: "m5", type: "purchase", label: "Target purchase", date: "2029-11-01", status: "upcoming" },
    ],
    activity: [
      { id: "a1", date: "2026-09-01", type: "payment", text: "September rent + purchase option payment received (€2,200)." },
      { id: "a2", date: "2026-07-12", type: "document", text: "Side letter countersigned and filed." },
    ],
  },
  {
    id: "the-bailey", name: "The Bailey", town: "Naas", county: "Kildare", type: "Own-door apartment",
    beds: "2 bed", photo: "/homes/the-bailey.jpg", status: "purchased", occupier: "Sarah & Tom Kelly",
    monthlyRent: 2600, monthlyOptionFee: 400, upfrontPayment: 15000,
    incomeToDate: 108000, expectedIncome: 108000, currentValue: 525000, projectedValue: 525000, yieldPct: 6.8,
    termMonths: 30, startDate: "2024-06-01", lastUpdate: "2026-08-30",
    milestones: [
      { id: "m1", type: "tenancy", label: "Tenancy commenced", date: "2024-06-01", status: "done" },
      { id: "m2", type: "move-in", label: "Occupier moved in", date: "2024-06-20", status: "done" },
      { id: "m3", type: "valuation", label: "Pre-purchase valuation", date: "2026-06-01", status: "done" },
      { id: "m4", type: "purchase", label: "Purchase option exercised", date: "2026-08-30", status: "done" },
    ],
    activity: [
      { id: "a1", date: "2026-08-30", type: "milestone", text: "Occupier exercised their purchase option, sale completed." },
      { id: "a2", date: "2026-06-01", type: "valuation", text: "Pre-purchase valuation confirmed at €525,000." },
    ],
  },
  {
    id: "hazel-mews", name: "Hazel Mews", town: "Castletroy", county: "Limerick", type: "Terraced house",
    beds: "3 bed", photo: "/homes/hazel-mews.jpg", status: "reserved", occupier: "Liam Walsh",
    monthlyRent: 1650, monthlyOptionFee: 300, upfrontPayment: 10000,
    incomeToDate: 10000, expectedIncome: 80200, currentValue: 268000, projectedValue: 300000, yieldPct: 8.1,
    termMonths: 36, startDate: "2027-02-01", lastUpdate: "2026-09-12",
    milestones: [
      { id: "m1", type: "tenancy", label: "Reservation & upfront payment", date: "2026-09-05", status: "done" },
      { id: "m2", type: "move-in", label: "Scheduled move-in", date: "2027-02-01", status: "upcoming" },
      { id: "m3", type: "valuation", label: "Year-1 valuation", date: "2028-02-01", status: "upcoming" },
      { id: "m4", type: "purchase", label: "Target purchase", date: "2030-02-01", status: "upcoming" },
    ],
    activity: [
      { id: "a1", date: "2026-09-05", type: "payment", text: "Upfront payment of €10,000 received on reservation." },
    ],
  },
  {
    id: "riverside-manor", name: "Riverside Manor", town: "Kilcullen", county: "Kildare", type: "Duplex",
    beds: "2 bed", photo: "/homes/riverside-manor.jpg", status: "occupied", occupier: "Aoife & Mark Doyle",
    monthlyRent: 1800, monthlyOptionFee: 350, upfrontPayment: 11000,
    incomeToDate: 23650, expectedIncome: 103200, currentValue: 298000, projectedValue: 335000, yieldPct: 7.0,
    termMonths: 48, startDate: "2025-09-01", lastUpdate: "2026-09-08",
    milestones: [
      { id: "m1", type: "tenancy", label: "Tenancy commenced", date: "2025-09-01", status: "done" },
      { id: "m2", type: "move-in", label: "Occupier moved in", date: "2025-09-20", status: "done" },
      { id: "m3", type: "valuation", label: "Year-1 valuation", date: "2026-09-01", status: "done" },
      { id: "m4", type: "purchase", label: "Target purchase", date: "2029-09-01", status: "upcoming" },
    ],
    activity: [
      { id: "a1", date: "2026-09-01", type: "payment", text: "September rent + purchase option payment received (€2,150)." },
    ],
  },
];

// Attach a contracted payment schedule (monthly rent + option) around "today".
function buildSchedule(p) {
  if (p.status === "available" || !p.monthlyRent) return [];
  const monthly = p.monthlyRent + p.monthlyOptionFee;
  const start = p.startDate ? new Date(p.startDate) : null;
  const rows = [];
  for (let k = -4; k <= 4; k++) {
    const d = new Date(NOW.getFullYear(), NOW.getMonth() + k, 1);
    if (start && d < new Date(start.getFullYear(), start.getMonth(), 1)) continue;
    if (p.status === "purchased" && d > new Date(2026, 7, 1)) break; // income stops at purchase
    // Build the date string from local parts (avoid toISOString UTC roll-back).
    const first = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
    const isThisMonth = d.getFullYear() === NOW.getFullYear() && d.getMonth() === NOW.getMonth();
    const status = d < new Date(NOW.getFullYear(), NOW.getMonth(), 1) ? "received" : isThisMonth ? "due" : "upcoming";
    rows.push({
      id: `${p.id}-sch-${k}`, date: first,
      label: `Monthly rent + option, ${d.toLocaleDateString("en-IE", { month: "long", year: "numeric" })}`,
      rent: p.monthlyRent, option: p.monthlyOptionFee, amount: monthly, status,
    });
  }
  return rows;
}

// Outstanding debt per property (LTV numerator). Illustrative in the sample.
// The Bailey's loan is repaid on the occupier's purchase, so it carries no debt.
const LOANS = { "clos-na-croise": 195000, "the-bailey": 0, "hazel-mews": 175000, "riverside-manor": 190000 };

export const PROPERTIES = BASE_PROPERTIES.map((p) => ({
  ...p,
  loanAmount: LOANS[p.id] ?? Math.round((p.currentValue || 0) * 0.6),
  paymentSchedule: buildSchedule(p),
}));

// Data-room documents (portfolio-wide + per property), tagged by category.
export const DOCUMENTS = [
  { id: "d1", title: "Homely Platform Services Agreement, Acme Capital", category: "Homely Platform Services Agreements", date: "2025-03-01", propertyId: null, size: "1.4 MB" },
  { id: "d2", title: "Master Side Letter, Portfolio Terms", category: "Side Letters", date: "2025-03-01", propertyId: null, size: "620 KB" },
  { id: "d3", title: "Q3 2026 Portfolio Report", category: "Other documents", date: "2026-09-30", propertyId: null, size: "3.4 MB" },
  { id: "d4", title: "Tenancy Agreement, Clós na Croise", category: "Tenancy Agreements", date: "2025-11-01", propertyId: "clos-na-croise", size: "2.1 MB" },
  { id: "d5", title: "Purchase Option Agreement, Clós na Croise", category: "Purchase Option Agreements", date: "2025-11-01", propertyId: "clos-na-croise", size: "1.8 MB" },
  { id: "d6", title: "Side Letter, Clós na Croise", category: "Side Letters", date: "2026-07-12", propertyId: "clos-na-croise", size: "540 KB" },
  { id: "d7", title: "Tenancy Agreement, The Bailey", category: "Tenancy Agreements", date: "2024-06-01", propertyId: "the-bailey", size: "2.0 MB" },
  { id: "d8", title: "Purchase Option Agreement, The Bailey", category: "Purchase Option Agreements", date: "2024-06-01", propertyId: "the-bailey", size: "1.9 MB" },
  { id: "d9", title: "Completion Statement, The Bailey", category: "Other documents", date: "2026-08-30", propertyId: "the-bailey", size: "410 KB" },
  { id: "d10", title: "Reservation & Option Agreement, Hazel Mews", category: "Purchase Option Agreements", date: "2026-09-05", propertyId: "hazel-mews", size: "1.7 MB" },
  { id: "d11", title: "Tenancy Agreement (draft), Hazel Mews", category: "Tenancy Agreements", date: "2026-09-05", propertyId: "hazel-mews", size: "1.6 MB" },
];

// Portfolio-level recent activity (newest first).
export const ACTIVITY = [
  { id: "g1", date: "2026-09-05", type: "payment", text: "Hazel Mews, upfront payment of €10,000 received on reservation." },
  { id: "g2", date: "2026-09-01", type: "payment", text: "Clós na Croise, September rent + purchase option payment received (€2,200)." },
  { id: "g3", date: "2026-08-30", type: "milestone", text: "The Bailey, occupier exercised their purchase option; sale completed." },
  { id: "g4", date: "2026-07-12", type: "document", text: "Clós na Croise, side letter countersigned and filed." },
  { id: "g5", date: "2026-06-01", type: "valuation", text: "The Bailey, pre-purchase valuation confirmed at €525,000." },
];

// ── Derivations ──────────────────────────────────────────────────────────────
export function portfolioKpis(properties = PROPERTIES) {
  const incomeToDate = sum(properties.map((p) => p.incomeToDate));
  const expectedIncome = sum(properties.map((p) => p.expectedIncome));
  const currentValue = sum(properties.map((p) => p.currentValue));
  const projectedValue = sum(properties.map((p) => p.projectedValue));
  const loan = sum(properties.map((p) => p.loanAmount));
  const equity = currentValue - loan;
  const ltv = currentValue ? (loan / currentValue) * 100 : 0;
  // Count individual units when a development has them; a unit-less development
  // counts as one. Occupancy and gross income are unit-level too, so a development
  // with some units let and some vacant is reflected accurately.
  const unitsList = properties.flatMap((p) => (p.units && p.units.length) ? p.units.map((u) => ({ ...u, _dev: p })) : [{ _devOnly: p }]);
  const units = unitsList.length;
  const occupied = unitsList.filter((u) => u._devOnly ? (u._devOnly.status === "occupied" || u._devOnly.status === "purchased") : !!u.occupier).length;
  const occupancyRate = units ? (occupied / units) * 100 : 0;
  // Gross monthly income from occupied units (rent + option).
  const grossMonthly = unitsList.reduce((a, u) => {
    if (u._devOnly) return a + (u._devOnly.status === "occupied" ? ((u._devOnly.monthlyRent || 0) + (u._devOnly.monthlyOptionFee || 0)) : 0);
    return a + (u.occupier ? ((u.rent || 0) + (u.option || 0)) : 0);
  }, 0);
  const annualGross = grossMonthly * 12;
  // Blended yield weighted by current value.
  const yieldPct = currentValue
    ? properties.reduce((a, p) => a + p.yieldPct * p.currentValue, 0) / currentValue
    : 0;
  const growth = currentValue ? ((projectedValue - currentValue) / currentValue) * 100 : 0;
  return { incomeToDate, expectedIncome, currentValue, projectedValue, loan, equity, ltv, units, occupied, occupancyRate, grossMonthly, annualGross, yieldPct, growth };
}

// Rolling annual projection: portfolio value grows toward projected value while
// debt amortises, so LTV falls year on year. Illustrative but data-driven.
export function ltvSeries(properties = PROPERTIES, years = 6) {
  const value0 = sum(properties.map((p) => p.currentValue));
  const projected = sum(properties.map((p) => p.projectedValue));
  const loan0 = sum(properties.map((p) => p.loanAmount));
  if (!value0) return [];
  // Annual growth to reach the projected value over the horizon.
  const g = Math.pow((projected || value0) / value0, 1 / (years - 1)) - 1;
  const paydown = loan0 * 0.06; // ~6% principal repaid per year
  const base = NOW.getFullYear();
  const pts = [];
  for (let n = 0; n < years; n++) {
    const value = Math.round(value0 * Math.pow(1 + g, n));
    const loan = Math.max(0, Math.round(loan0 - paydown * n));
    pts.push({ year: base + n, value, loan, equity: value - loan, ltv: value ? (loan / value) * 100 : 0 });
  }
  return pts;
}

// Illustrative cost assumptions for the net-income model.
export const MGMT_FEE_PCT = 8;    // Homely platform & management fee (% of gross)
export const LOAN_RATE_PCT = 4.5; // assumed cost of debt (% p.a.)

// Net-income cashflow: gross rent+option from occupied units, less the platform
// fee (= NOI), less debt service (interest), = net cashflow to equity. Annualised.
export function cashflow(properties = PROPERTIES, { feePct = MGMT_FEE_PCT, ratePct = LOAN_RATE_PCT } = {}) {
  const grossAnnual = sum(properties.filter((p) => p.status === "occupied").map((p) => (p.monthlyRent + p.monthlyOptionFee) * 12));
  const fee = grossAnnual * (feePct / 100);
  const noi = grossAnnual - fee;
  const loan = sum(properties.map((p) => p.loanAmount));
  const interest = loan * (ratePct / 100);
  const net = noi - interest;
  const value = sum(properties.map((p) => p.currentValue));
  const equity = value - loan;
  return {
    grossAnnual, feePct, fee, noi, ratePct, interest, net, netMonthly: net / 12,
    netYield: value ? (noi / value) * 100 : 0,        // net operating yield on value
    cashOnCash: equity ? (net / equity) * 100 : 0,    // net cashflow on equity
    dscr: interest ? noi / interest : null,           // debt service coverage
  };
}

// Value share by county (geographic allocation).
export function allocationByCounty(properties = PROPERTIES) {
  const total = sum(properties.map((p) => p.currentValue)) || 1;
  const m = {};
  properties.forEach((p) => { m[p.county] = (m[p.county] || 0) + p.currentValue; });
  return Object.entries(m)
    .map(([county, value]) => ({ county, value, pct: (value / total) * 100 }))
    .sort((a, b) => b.value - a.value);
}

export function allSchedule(properties = PROPERTIES) {
  return properties
    .flatMap((p) => (p.paymentSchedule || []).map((s) => ({ ...s, propertyId: p.id, propertyName: p.name })))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function upcomingMilestones(properties = PROPERTIES, limit = 5) {
  return properties
    .flatMap((p) => (p.milestones || []).map((m) => ({ ...m, propertyId: p.id, propertyName: p.name })))
    .filter((m) => m.status !== "done")
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, limit);
}

export function getProperty(id, properties = PROPERTIES) {
  return properties.find((p) => p.id === id) || null;
}

function sum(arr) { return arr.reduce((a, b) => a + (Number(b) || 0), 0); }
