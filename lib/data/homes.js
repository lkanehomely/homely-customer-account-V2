// ── BACKEND SEAM: HOMES ──────────────────────────────────────────────────────
// Mirrors the live Homely site's /homes listings and individual home pages.
// Today this returns static sample data; when merged into the Homely repo,
// replace getHomes()/getHome() with the site's real homes source (CMS / DB /
// API). Keep the shape stable — the account UI depends on it.
//
// Riverside Manor carries the real data from the website (gallery, features,
// home types, pricing). The other homes use representative sample data for those
// richer fields until the real per-home content is available.

/**
 * @typedef {Object} HomeType
 * @property {string} name    e.g. "The Cedar"
 * @property {string} spec    e.g. "1 bed · Apartment · 52.5 m²"
 * @property {number} rent    indicative monthly rent
 * @property {number} option  indicative monthly option payment
 * @property {string} [note]  e.g. "2 left", "Reserved"
 *
 * @typedef {Object} Home
 * @property {string} id
 * @property {string} name
 * @property {string} town
 * @property {string} county
 * @property {string} propertyType   e.g. "Duplex", "Apartment", "House"
 * @property {string} beds           e.g. "1-3 bed"
 * @property {number} baths
 * @property {number} sizeSqm
 * @property {string} ber
 * @property {number} monthly        indicative monthly rent (EUR)
 * @property {number} price          indicative price (EUR)
 * @property {number} setupFee       setup fee (EUR)
 * @property {string} term           e.g. "3–5 years"
 * @property {"available"|"coming-soon"|"reserved"|"sold"} status
 * @property {string} [note]         e.g. "Only 3 left"
 * @property {string} tone           accent colour
 * @property {string} photo          card photo
 * @property {string[]} gallery      detail-page gallery
 * @property {string[]} features
 * @property {HomeType[]} types
 * @property {string} [blurb]
 */

/** @type {Home[]} */
const HOMES = [
  {
    id: "riverside-manor",
    name: "Riverside Manor",
    town: "Kilcullen, Co. Kildare",
    county: "Kildare",
    propertyType: "Duplex",
    beds: "1-3 bed",
    baths: 2,
    sizeSqm: 111,
    ber: "A2",
    monthly: 1800,
    price: 395000,
    setupFee: 10000,
    term: "3–5 years",
    status: "available",
    note: "Only 3 remaining",
    tone: "#9FE1CB",
    photo: "/homes/riverside-manor.jpg",
    gallery: [
      "/homes/riverside-manor.jpg",
      "/homes/riverside-kitchen.jpg",
      "/homes/riverside-living.jpg",
      "/homes/riverside-bedroom-green.jpg",
      "/homes/riverside-bedroom-red.jpg",
    ],
    features: [
      "A2 BER with air-to-water heat pumps",
      "On the River Liffey in Kilcullen village",
      "45 minutes to Dublin via the M9",
      "Own-door access and parking",
      "Open-plan kitchen and living",
    ],
    types: [
      { name: "The Cedar", spec: "1 bed · Apartment · 52.5 m²", rent: 1800, option: 420, note: "2 left" },
      { name: "The Beech", spec: "2 bed · Apartment · 81.7 m²", rent: 2200, option: 500, note: "Reserved" },
      { name: "The Elm", spec: "3 bed · Duplex · 111 m²", rent: 2650, option: 580, note: "1 left" },
    ],
    blurb:
      "Brand-new A2-rated homes in the heart of Kilcullen, Co. Kildare, on the River Liffey and just 45 minutes from Dublin via the M9. A mix of one and two-bed apartments and a three-bed duplex, with air-to-water heat pumps throughout.",
  },
  {
    id: "clos-na-croise",
    name: "Clós na Croise, Ballivor",
    town: "Ballivor, Co. Meath",
    county: "Meath",
    propertyType: "House",
    beds: "2-3 bed",
    baths: 2,
    sizeSqm: 90,
    ber: "A2",
    monthly: 1850,
    price: 330000,
    setupFee: 8250,
    term: "3–5 years",
    status: "available",
    note: "Only 4 remaining",
    tone: "#B5D4F4",
    photo: "/homes/clos-na-croise.jpg",
    gallery: ["/homes/clos-na-croise.jpg"],
    features: [
      "A-rated energy efficiency",
      "Quiet village setting in Ballivor",
      "Own-door family homes with parking",
      "Close to schools and local amenities",
      "Open-plan kitchen and living",
    ],
    types: [],
    blurb: "A small scheme of well-built family homes in a quiet Meath village.",
  },
  {
    id: "the-bailey",
    name: "The Bailey",
    town: "Naas, Co. Kildare",
    county: "Kildare",
    propertyType: "House",
    beds: "4 bed",
    baths: 3,
    sizeSqm: 160,
    ber: "A3",
    monthly: 2600,
    price: 495000,
    setupFee: 12500,
    term: "3–5 years",
    status: "reserved",
    tone: "#F4C572",
    photo: "/homes/the-bailey.jpg",
    gallery: ["/homes/the-bailey.jpg"],
    features: [
      "Spacious four-bedroom layout",
      "Close to Naas town centre",
      "A-rated with heat-pump heating",
      "Large garden and private driveway",
      "Excellent commuter links to Dublin",
    ],
    types: [],
    blurb: "A spacious four-bed close to Naas town centre.",
  },
  {
    id: "hazel-mews",
    name: "Hazel Mews",
    town: "Castletroy, Co. Limerick",
    county: "Limerick",
    propertyType: "Apartment",
    beds: "3-4 bed",
    baths: 3,
    sizeSqm: 115,
    ber: "A2",
    monthly: 2650,
    price: 460000,
    setupFee: 11500,
    term: "3–5 years",
    status: "coming-soon",
    note: "Available Q1 2027",
    tone: "#C9C2F4",
    photo: "/homes/hazel-mews.jpg",
    gallery: ["/homes/hazel-mews.jpg"],
    features: [
      "Brand-new A-rated homes",
      "Castletroy, close to UL and the city",
      "Air-to-water heat pumps",
      "Own-door access and parking",
      "Open-plan living",
    ],
    types: [],
    blurb: "New homes in Castletroy, close to UL and the city.",
  },
  {
    id: "castletroy-development",
    name: "Castletroy Development",
    town: "Castletroy, Co. Limerick",
    county: "Limerick",
    propertyType: "House",
    beds: "3 bed",
    baths: 2,
    sizeSqm: 95,
    ber: "A2",
    monthly: 1750,
    price: 315000,
    setupFee: 8000,
    term: "3–5 years",
    status: "coming-soon",
    note: "Available Q4 2027",
    tone: "#9FE1CB",
    photo: "/homes/castletroy-development.jpg",
    gallery: ["/homes/castletroy-development.jpg"],
    features: [
      "A-rated new homes",
      "Castletroy, near Limerick city",
      "Heat-pump heating",
      "Parking and own-door access",
      "Modern open-plan design",
    ],
    types: [],
    blurb: "A larger Castletroy scheme, coming later in 2027.",
  },
  {
    id: "cushina-avenue",
    name: "Cushina Avenue",
    town: "Portarlington, Co. Laois",
    county: "Laois",
    propertyType: "House",
    beds: "3 bed",
    baths: 2,
    sizeSqm: 104,
    ber: "A3",
    monthly: 1500,
    price: 275000,
    setupFee: 7000,
    term: "3–5 years",
    status: "coming-soon",
    note: "Coming soon",
    tone: "#F4C572",
    photo: "/homes/cushina-avenue.jpg",
    gallery: ["/homes/cushina-avenue.jpg"],
    features: [
      "Great-value family homes",
      "Portarlington, with rail links to Dublin",
      "A-rated energy efficiency",
      "Private parking",
      "Close to schools and amenities",
    ],
    types: [],
    blurb: "Great-value family homes in Portarlington.",
  },
  {
    id: "kylemore",
    name: "Kylemore",
    town: "Killiney, Co. Dublin",
    county: "Dublin",
    propertyType: "House",
    beds: "4 bed",
    baths: 2,
    sizeSqm: 130,
    ber: "B2",
    monthly: 5500,
    price: 950000,
    setupFee: 23750,
    term: "3–5 years",
    status: "sold",
    tone: "#B5D4F4",
    photo: "/homes/kylemore.jpg",
    gallery: ["/homes/kylemore.jpg"],
    features: [
      "Premium Killiney location",
      "Close to sea and mountains",
      "Generous four-bedroom layout",
      "Landscaped garden",
      "Highly sought-after address",
    ],
    types: [],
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
