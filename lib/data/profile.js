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
