// ── BACKEND SEAM: MESSAGES ───────────────────────────────────────────────────
// Advisor ↔ customer thread. Persisted per-device (localStorage) for the
// prototype so sending works end to end; later, back with the real messaging /
// inbox source (and deliver to the advisor via the CRM). `unread` drives the
// sidebar badge.

export const ADVISOR = {
  name: "Aoife Byrne",
  role: "Your Homely advisor",
  initials: "AB",
  availability: "Usually replies within a few hours",
};

// Initial thread (oldest → newest).
const SEED_THREAD = [
  { from: "advisor", at: "2026-08-18T10:12:00Z", text: "Hi Jane — your July payment came through, thanks. You're 19 months in with a clean record, which is exactly what lenders want to see." },
  { from: "advisor", at: "2026-08-18T10:13:00Z", text: "One thing for the diary: we should book your year-two valuation soon so your estimated value and discounts stay accurate. Want me to line up a surveyor?" },
  { from: "customer", at: "2026-08-19T18:40:00Z", text: "Yes please, that would be great. Afternoons work best for me." },
  { from: "advisor", at: "2026-08-20T09:05:00Z", text: "Perfect. I'll send a couple of afternoon slots for early September. Also — your next coaching session (5 of 6) is ready to book whenever you are." },
];

export const UNREAD = 2; // seed unread count before the thread is opened

const READ_KEY = "homely.messagesReadAt";

// Unread badge: the seed count until the customer opens Messages, then clears.
export function getUnread() {
  if (typeof window === "undefined") return UNREAD;
  try {
    return window.localStorage.getItem(READ_KEY) ? 0 : UNREAD;
  } catch {
    return UNREAD;
  }
}

export function markRead() {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(READ_KEY, new Date().toISOString()); } catch {}
  }
}

// Suggested topics shown above the composer.
export const SUGGESTIONS = [
  "Book a viewing",
  "A question about my documents",
  "About my home",
  "Change a payment date",
];

const KEY = "homely.messages";

export function getThread() {
  if (typeof window === "undefined") return SEED_THREAD;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return SEED_THREAD;
}

function write(thread) {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(KEY, JSON.stringify(thread)); } catch {}
  }
}

export function sendMessage(text) {
  const thread = [...getThread(), { from: "customer", at: new Date().toISOString(), text }];
  write(thread);
  return thread;
}

// Simulated advisor acknowledgement (stands in for a real reply from the team).
export function appendAdvisorReply(text) {
  const thread = [...getThread(), { from: "advisor", at: new Date().toISOString(), text }];
  write(thread);
  return thread;
}

export function autoReplyFor(text) {
  const t = text.toLowerCase();
  if (t.includes("viewing")) return "Happy to help you book a viewing — I'll send a few slots shortly. Which days suit you best?";
  if (t.includes("document") || t.includes("upload")) return "No problem — I can see your documents. Let me take a look and I'll come back to you on anything outstanding.";
  if (t.includes("payment")) return "Sure — I can help with your payments. I'll check the details and confirm the options for you.";
  return "Thanks Jane, I've got that — I'll come back to you shortly. Anything else I can help with in the meantime?";
}

export async function getMessages() {
  return { advisor: ADVISOR, thread: getThread(), unread: UNREAD };
}
