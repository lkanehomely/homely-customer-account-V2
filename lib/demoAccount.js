// ── FRESH DEMO ACCOUNT (prototype/stub only) ─────────────────────────────────
// On stub sign-up, personalise the account to the new persona and start it
// EMPTY — 0 documents, no home chosen, blank contact details, stage "preparing"
// — so a live "sign up → onboard → upload documents" walkthrough tells the real
// story instead of showing seeded sample data. Real (Supabase) sign-up handles
// this via the profiles row, so this is stub-only.
import { saveProfile } from "@/lib/data/profile";
import { writeDocStatus, ALL_ITEMS } from "@/lib/data/documents";

const FRESH_KEY = "homely.freshDemo";

export function isFreshDemo() {
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem(FRESH_KEY) === "1"; } catch { return false; }
}

export function startFreshDemoAccount({ firstName = "", lastName = "", email = "" } = {}) {
  if (typeof window === "undefined") return;

  // Personalise + blank everything the onboarding checklist asks for.
  saveProfile({
    firstName, lastName, email,
    phone: "", dob: "", addressLine1: "", addressCity: "", addressCounty: "", eircode: "",
    coApplicant: { name: "", email: "" },
    homePreference: null,
    comms: { paymentReminders: true, journeyUpdates: true, newHomes: true, newsletter: false },
    channels: { email: true, sms: true },
    memberSince: new Date().toISOString().slice(0, 10),
  });

  // Documents start empty (nothing accepted yet).
  const docs = {};
  ALL_ITEMS.forEach((i) => { docs[i.id] = "needed"; });
  writeDocStatus(docs);

  // Clear any seeded history and put them at the start of the journey.
  try {
    ["homely.savedHomes", "homely.viewedHomes", "homely.waitlist", "homely.applications",
     "homely.celebrated", "homely.messages", "homely.messagesReadAt"].forEach((k) => window.localStorage.removeItem(k));
    window.localStorage.setItem("homely.stage", "preparing");
    window.localStorage.setItem(FRESH_KEY, "1");
  } catch {}
}
