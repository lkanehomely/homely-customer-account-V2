// ── BACKEND SEAM: MESSAGES ───────────────────────────────────────────────────
// Advisor ↔ customer thread. Sample data only; later, back with the real
// messaging/inbox source. `unread` drives the sidebar badge.

export const ADVISOR = {
  name: "Aoife Byrne",
  role: "Your Homely advisor",
  initials: "AB",
};

// Oldest → newest.
export const THREAD = [
  { from: "advisor", at: "2026-08-18T10:12:00Z", text: "Hi Jane — your July payment came through, thanks. You're 19 months in with a clean record, which is exactly what lenders want to see." },
  { from: "advisor", at: "2026-08-18T10:13:00Z", text: "One thing for the diary: we should book your year-two valuation soon so your estimated value and discounts stay accurate. Want me to line up a surveyor?" },
  { from: "customer", at: "2026-08-19T18:40:00Z", text: "Yes please, that would be great. Afternoons work best for me." },
  { from: "advisor", at: "2026-08-20T09:05:00Z", text: "Perfect. I'll send a couple of afternoon slots for early September. Also — your next coaching session (5 of 6) is ready to book whenever you are." },
];

export const UNREAD = 2;

export async function getMessages() {
  return { advisor: ADVISOR, thread: THREAD, unread: UNREAD };
}
