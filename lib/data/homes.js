// ── BACKEND SEAM: HOMES ──────────────────────────────────────────────────────
// Real content mirrored from the live Homely site's /homes pages (Oct 2025).
// When merged into the Homely repo, replace getHomes()/getHome() with the site's
// real homes source (CMS / DB / API); keep the shape stable.

/**
 * @typedef {Object} HomeType
 * @property {string} name
 * @property {string} spec
 * @property {number} [rent]
 * @property {number} [option]
 * @property {string} [note]
 *
 * @typedef {Object} Home
 * @property {string} id
 * @property {string} name
 * @property {string} town
 * @property {string} county
 * @property {string} propertyType
 * @property {string} beds
 * @property {number} baths
 * @property {number} sizeSqm
 * @property {string} ber
 * @property {number} monthly
 * @property {number} price
 * @property {number} setupFee
 * @property {string} term
 * @property {"available"|"coming-soon"|"reserved"|"sold"} status
 * @property {string} [remaining]     e.g. "Only 3 remaining"
 * @property {string} [availableFrom] e.g. "Q1 2027"
 * @property {string} tone
 * @property {string} photo
 * @property {string[]} gallery
 * @property {string[]} features
 * @property {HomeType[]} types
 * @property {string} blurb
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
    remaining: "Only 3 remaining",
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
    propertyType: "Apartment",
    beds: "2-3 bed",
    baths: 2,
    sizeSqm: 90,
    ber: "B2",
    monthly: 1850,
    price: 295000,
    setupFee: 10000,
    term: "3–5 years",
    status: "available",
    remaining: "Only 4 remaining",
    tone: "#B5D4F4",
    photo: "/homes/clos-na-croise.jpg",
    gallery: ["/homes/clos-na-croise.jpg", "/homes/clos-2.jpg", "/homes/clos-3.jpg", "/homes/clos-4.jpg"],
    features: [
      "B2 BER, energy efficient",
      "Private own-door access and parking",
      "Pet-friendly",
      "Furnished or unfurnished",
      "Walking distance to village amenities",
      "Mortgage coaching with Engage Financial",
    ],
    types: [
      { name: "2-bed apartment", spec: "2 bed · Apartment", rent: 1450 },
      { name: "3-bed apartment", spec: "3 bed · Apartment", rent: 1850 },
    ],
    blurb:
      "Newly refurbished, own-door apartments in the heart of Ballivor village, Co. Meath. Two and three-bed homes, B-rated and pet-friendly, with private parking and an easy commute to Dublin and the Midlands.",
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
    ber: "A",
    monthly: 2600,
    price: 525000,
    setupFee: 10000,
    term: "3–5 years",
    status: "reserved",
    tone: "#F4C572",
    photo: "/homes/the-bailey.jpg",
    gallery: ["/homes/the-bailey.jpg", "/homes/bailey-2.jpg", "/homes/bailey-3.jpg", "/homes/bailey-4.jpg", "/homes/bailey-5.jpg"],
    features: [
      "A-rated energy efficiency",
      "Four bedrooms over three floors",
      "Utility and downstairs WC",
      "Private rear garden and parking",
      "Walk to Naas town centre",
    ],
    types: [],
    blurb:
      "A spacious four-bed family home at The Bailey, Naas, Co. Kildare. A-rated and finished to a high standard over three floors, on the doorstep of the town and an easy commute to Dublin.",
  },
  {
    id: "hazel-mews",
    name: "Hazel Mews",
    town: "Castletroy, Co. Limerick",
    county: "Limerick",
    propertyType: "House",
    beds: "3-4 bed",
    baths: 3,
    sizeSqm: 115,
    ber: "A",
    monthly: 2650,
    price: 365000,
    setupFee: 10000,
    term: "3–5 years",
    status: "coming-soon",
    remaining: "Only 7 remaining",
    availableFrom: "Q1 2027",
    tone: "#C9C2F4",
    photo: "/homes/hazel-mews.jpg",
    gallery: ["/homes/hazel-mews.jpg", "/homes/hazel-mews-2.jpg"],
    features: [
      "6 three-bed semi-detached homes",
      "1 four-bed family home",
      "BER A-rated, modern construction",
      "6 min to University of Limerick",
      "Customise your interior with Hapi Homes",
      "Secure your home from €12,500",
    ],
    types: [
      { name: "3-bed semi-detached", spec: "3 bed · House", rent: 2650, note: "6 left" },
      { name: "4-bed home", spec: "4 bed · House", note: "1 left" },
    ],
    blurb:
      "A collection of three and four-bed terraced and semi-detached homes in Castletroy, Limerick, just six minutes from the University of Limerick and 17 from the city. BER A-rated, with digital interior customisation through Hapi Homes. Join the waitlist to register your interest.",
  },
  {
    id: "castletroy-development",
    name: "Castletroy Development",
    town: "Castletroy, Co. Limerick",
    county: "Limerick",
    propertyType: "Apartment",
    beds: "1-3 bed",
    baths: 2,
    sizeSqm: 95,
    ber: "A",
    monthly: 1750,
    price: 320000,
    setupFee: 10000,
    term: "3–5 years",
    status: "coming-soon",
    availableFrom: "Q4 2027",
    tone: "#9FE1CB",
    photo: "/homes/castletroy-development.jpg",
    gallery: ["/homes/castletroy-development.jpg", "/homes/castletroy-2.jpg", "/homes/castletroy-3.jpg", "/homes/castletroy-4.jpg"],
    features: [
      "One, two and three-bed homes",
      "Available Q4 2027",
      "Beside the University of Limerick",
      "A-rated, energy efficient",
      "Excellent transport links",
    ],
    types: [],
    blurb:
      "Our new Castletroy development brings one, two and three-bed homes to one of Limerick's most connected suburbs, beside the University of Limerick. Available Q4 2027, join the waitlist to be first to hear.",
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
    ber: "A",
    monthly: 1500,
    price: 315000,
    setupFee: 10000,
    term: "3–5 years",
    status: "coming-soon",
    tone: "#F4C572",
    photo: "/homes/cushina-avenue.jpg",
    gallery: [
      "/homes/cushina-avenue.jpg",
      "/homes/cushina-2.jpg",
      "/homes/cushina-3.jpg",
      "/homes/cushina-4.jpg",
      "/homes/cushina-5.jpg",
      "/homes/cushina-6.jpg",
      "/homes/cushina-7.jpg",
    ],
    features: [
      "A-rated, energy efficient",
      "Three-bed semi-detached homes",
      "Private gardens and parking",
      "Walk to Portarlington town",
      "On the Dublin commuter rail line",
    ],
    types: [],
    blurb:
      "Three-bed A-rated family homes at Cushina Avenue, Dunkeel's new development in Portarlington, Co. Laois, within easy reach of the town and the Dublin commuter rail line. Join the waitlist to register your interest.",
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
    ber: "A",
    monthly: 5500,
    price: 925000,
    setupFee: 10000,
    term: "3–5 years",
    status: "sold",
    tone: "#B5D4F4",
    photo: "/homes/kylemore.jpg",
    gallery: ["/homes/kylemore.jpg", "/homes/kylemore-2.jpg", "/homes/kylemore-3.jpg", "/homes/kylemore-4.jpg", "/homes/kylemore-5.jpg"],
    features: [
      "A-rated energy efficiency",
      "Four bedrooms over three floors",
      "Minutes from Killiney beach and DART",
      "High-specification finish",
      "Marlet Property Group development",
    ],
    types: [],
    blurb:
      "A four-bed family home at Kylemore, Marlet's exclusive development on Church Road, Killiney, minutes from the beach and the DART, with easy access to the M50.",
  },
];

export const COUNTIES = ["Dublin", "Kildare", "Laois", "Limerick", "Meath"];

export const STATUS_LABEL = {
  "coming-soon": "Coming soon",
  available: "Available now",
  reserved: "Reserved",
  occupied: "Occupied",
  sold: "Purchased",
  let: "Occupied", // legacy value, same UX
};

// Statuses that mean the home is still visible on the public listings
// (customer /account/homes + website /homes). Occupied + sold + let are
// filtered out at the base layer, so they never appear even if someone
// bookmarks the browser with status=all.
export const PUBLIC_STATUSES = new Set(["coming-soon", "available", "reserved"]);
export function isPublic(status) { return PUBLIC_STATUSES.has(status); }

export async function getHomes() {
  return HOMES;
}

export async function getHome(id) {
  return HOMES.find((h) => h.id === id) || null;
}
