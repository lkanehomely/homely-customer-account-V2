// ── BACKEND SEAM: SAVED / VIEWED HOMES ───────────────────────────────────────
// Feature 5 ("My viewed homes") + saving from the Homes list. Persisted in
// localStorage for the prototype; later, store against the customer record.
// Tracks two things per home: whether it's saved, and viewing activity.

const SAVED_KEY = "homely.savedHomes";
const VIEWED_KEY = "homely.viewedHomes";

function read(key) {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}
function write(key, val) {
  if (typeof window !== "undefined")
    window.localStorage.setItem(key, JSON.stringify(val));
}

// ─ Saved (hearted) homes ─
export function getSavedIds() {
  return Object.keys(read(SAVED_KEY)).filter((id) => read(SAVED_KEY)[id]);
}
export function isSaved(id) {
  return !!read(SAVED_KEY)[id];
}
export function toggleSaved(id) {
  const s = read(SAVED_KEY);
  s[id] = !s[id];
  write(SAVED_KEY, s);
  return !!s[id];
}

// ─ Viewed homes (recently opened) + booked viewings ─
// shape: { [id]: { lastViewed: ISO, viewingBooked: ISO | null } }
export function getViewed() {
  return read(VIEWED_KEY);
}
export function markViewed(id) {
  const v = read(VIEWED_KEY);
  v[id] = { ...(v[id] || {}), lastViewed: new Date().toISOString() };
  write(VIEWED_KEY, v);
}
export function bookViewing(id) {
  const v = read(VIEWED_KEY);
  v[id] = { ...(v[id] || {}), viewingBooked: new Date().toISOString() };
  write(VIEWED_KEY, v);
}

// Seed a little history the first time, so "My homes" isn't empty in the demo.
export function seedIfEmpty() {
  if (typeof window === "undefined") return;
  if (!window.localStorage.getItem(VIEWED_KEY)) {
    write(VIEWED_KEY, {
      "riverside-manor": {
        lastViewed: "2026-08-20T10:00:00.000Z",
        viewingBooked: "2026-08-28T14:00:00.000Z",
      },
      "clos-na-croise": {
        lastViewed: "2026-08-18T16:30:00.000Z",
        viewingBooked: null,
      },
    });
  }
  if (!window.localStorage.getItem(SAVED_KEY)) {
    write(SAVED_KEY, { "clos-na-croise": true });
  }
}
