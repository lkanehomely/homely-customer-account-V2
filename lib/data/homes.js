// ── BACKEND SEAM: HOMES ──────────────────────────────────────────────────────
// Mirrors the live Homely site's /homes listings. Today this returns static
// sample data; when merged into the Homely repo, replace the body of
// getHomes()/getHome() with the site's real homes source (CMS / DB / API).
// The shape below is what the account UI expects — keep it stable.

/**
 * @typedef {Object} Home
 * @property {string} id
 * @property {string} name
 * @property {string} town
 * @property {string} county
 * @property {string} beds        e.g. "1-3 bed"
 * @property {number} baths
 * @property {number} sizeSqm
 * @property {number} monthly      indicative monthly rent (EUR)
 * @property {"available"|"coming-soon"|"reserved"|"sold"} status
 * @property {string} [note]       e.g. "Only 3 left", "Available Q1 2027"
 * @property {string} tone         accent colour for the card artwork
 * @property {string} [blurb]
 */

/** @type {Home[]} */
const HOMES = [
  {
    id: "riverside-manor",
    photo: "/homes/riverside-manor.jpg",
    name: "Riverside Manor",
    town: "Kilcullen, Co. Kildare",
    county: "Kildare",
    beds: "1-3 bed",
    baths: 2,
    sizeSqm: 111,
    monthly: 1800,
    price: 315000, // approx Homely value, for the affordability prefill
    status: "available",
    note: "Only 3 left",
    tone: "#9FE1CB",
    blurb:
      "Brand-new A2-rated homes on the River Liffey, 45 minutes from Dublin via the M9. Air-to-water heat pumps throughout.",
  },
  {
    id: "clos-na-croise",
    photo: "/homes/clos-na-croise.jpg",
    name: "Clós na Croise, Ballivor",
    town: "Ballivor, Co. Meath",
    county: "Meath",
    beds: "2-3 bed",
    baths: 2,
    sizeSqm: 90,
    monthly: 1850,
    price: 330000, // approx Homely value, for the affordability prefill
    status: "available",
    note: "Only 4 left",
    tone: "#B5D4F4",
    blurb: "A small scheme of well-built family homes in a quiet Meath village.",
  },
  {
    id: "the-bailey",
    photo: "/homes/the-bailey.jpg",
    name: "The Bailey",
    town: "Naas, Co. Kildare",
    county: "Kildare",
    beds: "4 bed",
    baths: 3,
    sizeSqm: 160,
    monthly: 2600,
    price: 495000, // approx Homely value, for the affordability prefill
    status: "reserved",
    tone: "#F4C572",
    blurb: "A spacious four-bed close to Naas town centre.",
  },
  {
    id: "hazel-mews",
    photo: "/homes/hazel-mews.jpg",
    name: "Hazel Mews",
    town: "Castletroy, Co. Limerick",
    county: "Limerick",
    beds: "3-4 bed",
    baths: 3,
    sizeSqm: 115,
    monthly: 2650,
    price: 460000, // approx Homely value, for the affordability prefill
    status: "coming-soon",
    note: "Available Q1 2027",
    tone: "#C9C2F4",
    blurb: "New homes in Castletroy, close to UL and the city.",
  },
  {
    id: "castletroy-development",
    photo: "/homes/castletroy-development.jpg",
    name: "Castletroy Development",
    town: "Castletroy, Co. Limerick",
    county: "Limerick",
    beds: "3 bed",
    baths: 2,
    sizeSqm: 95,
    monthly: 1750,
    price: 315000, // approx Homely value, for the affordability prefill
    status: "coming-soon",
    note: "Available Q4 2027",
    tone: "#9FE1CB",
    blurb: "A larger Castletroy scheme, coming later in 2027.",
  },
  {
    id: "cushina-avenue",
    photo: "/homes/cushina-avenue.jpg",
    name: "Cushina Avenue",
    town: "Portarlington, Co. Laois",
    county: "Laois",
    beds: "3 bed",
    baths: 2,
    sizeSqm: 104,
    monthly: 1500,
    price: 275000, // approx Homely value, for the affordability prefill
    status: "coming-soon",
    note: "Coming soon",
    tone: "#F4C572",
    blurb: "Great-value family homes in Portarlington.",
  },
  {
    id: "kylemore",
    photo: "/homes/kylemore.jpg",
    name: "Kylemore",
    town: "Killiney, Co. Dublin",
    county: "Dublin",
    beds: "4 bed",
    baths: 2,
    sizeSqm: 130,
    monthly: 5500,
    price: 950000, // approx Homely value, for the affordability prefill
    status: "sold",
    tone: "#B5D4F4",
    blurb: "A premium Killiney home — now sold.",
  },
];

export const COUNTIES = ["Dublin", "Kildare", "Laois", "Limerick", "Meath"];

export const STATUS_LABEL = {
  available: "Available",
  "coming-soon": "Coming soon",
  reserved: "Reserved",
  sold: "Sold",
};

export async function getHomes() {
  return HOMES;
}

export async function getHome(id) {
  return HOMES.find((h) => h.id === id) || null;
}
