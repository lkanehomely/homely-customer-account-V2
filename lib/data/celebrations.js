// ── BACKEND SEAM: CELEBRATIONS ("seen" flags) ────────────────────────────────
// Remembers which one-time celebrations the customer has already been shown, so
// a milestone celebration fires ONCE (when first crossed) and never again.
//
// Prototype: persists per-device in localStorage.
// Later (proper): persist per-user server-side (e.g. user.celebratedMilestones)
// so it's authoritative and consistent across devices — replace the read/write
// below with API calls and keep the same three functions.

const KEY = "homely.celebrated";

function read() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

/** Has this celebration already been shown? (SSR-safe: treats as "yes" so we
 *  never flash confetti before hydration decides.) */
export function hasCelebrated(id) {
  if (typeof window === "undefined") return true;
  return read().includes(id);
}

/** Should we celebrate this milestone now? Only if earned and not yet seen. */
export function shouldCelebrate(id) {
  return !hasCelebrated(id);
}

/** Record that this celebration has now been shown. */
export function markCelebrated(id) {
  if (typeof window === "undefined") return;
  const seen = read();
  if (!seen.includes(id)) {
    seen.push(id);
    try { window.localStorage.setItem(KEY, JSON.stringify(seen)); } catch {}
  }
}
