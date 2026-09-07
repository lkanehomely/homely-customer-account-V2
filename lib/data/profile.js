// ── BACKEND SEAM: PROFILE ────────────────────────────────────────────────────
// The customer's profile — the single record shared with (and edited from) their
// application. The personal, contact and address details here are the same ones
// the application/CRM uses, so keeping them current keeps the application
// accurate. Persisted per-device (localStorage) for the prototype; later, back
// with the real per-user record and sync to the CRM.

const KEY = "homely.profile";

const DEFAULT = {
  firstName: "Jane",
  lastName: "Nolan",
  email: "jane@example.com",
  phone: "+353 87 123 4567",
  dob: "1992-05-14",
  addressLine1: "12 Ballivor Green",
  addressCity: "Ballivor",
  addressCounty: "Meath",
  eircode: "C15 XY21",
  coApplicant: { name: "", email: "" },
  homePreference: null, // "available" | "own" | null (see HOME_PREFERENCES)
  comms: { paymentReminders: true, journeyUpdates: true, newHomes: true, newsletter: false },
  channels: { email: true, sms: true },
  memberSince: "2024-09-01",
};

export function getProfile() {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT;
}

export function saveProfile(patch) {
  const next = { ...getProfile(), ...patch };
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  }
  return next;
}

export function fullName(p = getProfile()) {
  return `${p.firstName} ${p.lastName}`.trim();
}

export function initials(p = getProfile()) {
  return `${(p.firstName || "?")[0] || ""}${(p.lastName || "")[0] || ""}`.toUpperCase();
}

// How the customer wants to find their home, and the expected approval timeline.
export const HOME_PREFERENCES = {
  available: {
    id: "available",
    label: "Choose from our available homes",
    blurb: "Pick from homes we already have on the programme.",
    timelineTitle: "A few weeks to your keys",
    timelineBody: "Upload your documents, choose a home that suits your budget, and once it's approved for you the legals begin — usually just a few weeks to your keys.",
    steps: [
      { label: "Upload your documents", note: "~1–2 weeks", info: "Upload the relevant documents so you're application & assessment ready! If there are any documents you can't obtain or don't have access to — just send the Homely team a message." },
      { label: "Choose a home in your budget", note: "browse now", info: "Use our affordability calculator and begin browsing available homes within your budget. See one you like? Book a viewing or send an enquiry and the team will be in touch." },
      { label: "Approval & legals begin", note: "", info: "Once you've had the opportunity to view the property you like and wish to proceed, you'll be asked to place a booking deposit while the Homely team reviews your application in full. Once formally approved, the legal process will begin and contracts will be issued." },
      { label: "Move in", note: "~4–8 weeks", info: "Once legals close — typically within 4 to 8 weeks — you can move in and start your Rent-to-Own programme, beginning your journey towards homeownership!" },
    ],
  },
  own: {
    id: "own",
    label: "Choose your own home",
    blurb: "Found somewhere you love? We'll assess it for the programme.",
    timelineTitle: "Typically 6–9 months to your keys",
    timelineBody: "After your documents, you join our waitlist and we send you suitable homes. Assessment and approval typically takes 3–6 months, then closing takes around 12 weeks. You're on our list and we'll keep you updated at every step.",
    steps: [
      { label: "Upload your documents", note: "~1–2 weeks", info: "Upload the relevant documents so you're application & assessment ready! If there are any documents you can't obtain or don't have access to — just send the Homely team a message." },
      { label: "Join the waitlist & send suitable homes", note: "", info: "We're currently operating a waitlist for our 'Choose Your Own' option as we work through all of our applications. Please send us some properties you'd be interested in to give us a better understanding of your desired property. Please note we require a minimum BER of C3 / C." },
      { label: "Assessment & approval", note: "~3–6 months", info: "Once we have capacity to accommodate the purchase of your preferred home, we'll begin our full assessment of your application with regard to that property." },
      { label: "Closing & move in", note: "~12 weeks", info: "Once approved, we'll proceed to purchase the property on your behalf and begin your Rent-to-Own programme. Closing timelines typically take up to 12 weeks." },
    ],
  },
};
