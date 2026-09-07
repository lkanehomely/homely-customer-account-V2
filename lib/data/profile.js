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
      { label: "Upload your documents", note: "~1–2 weeks" },
      { label: "Choose a home in your budget", note: "browse now" },
      { label: "Approval & legals begin", note: "~2–4 weeks" },
      { label: "Move in", note: "" },
    ],
  },
  own: {
    id: "own",
    label: "Choose your own home",
    blurb: "Found somewhere you love? We'll assess it for the programme.",
    timelineTitle: "Typically 6–9 months to your keys",
    timelineBody: "After your documents, you join our waitlist and we send you suitable homes. Assessment and approval typically takes 3–6 months, then closing takes around 12 weeks. You're on our list and we'll keep you updated at every step.",
    steps: [
      { label: "Upload your documents", note: "~1–2 weeks" },
      { label: "Join the waitlist & send suitable homes", note: "" },
      { label: "Assessment & approval", note: "~3–6 months" },
      { label: "Closing & move in", note: "~12 weeks" },
    ],
  },
};
