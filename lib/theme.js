// Homely account — "Design System v2" tokens.
// Editorial direction from the Homely Design System prototype: deep forest green,
// a coral/rose accent, a warm cream ground, and a serif display face. Token NAMES
// are kept stable (screens reference C.green, C.navy, C.paper…) so the whole app
// reskins from this one file; VALUES carry the v2 look.

export const C = {
  // Greens
  green: "#2E5A42", // primary — buttons, active, brand
  greenDark: "#21432F", // hover / pressed
  greenDeep: "#163A2B", // sidebar / hero deepest
  greenTint: "#E7EEE4", // pale sage surface
  greenMid: "#4FA37B", // ring / secondary accent
  sage: "#8CA595", // muted text on dark green
  sagePill: "#D9E5D5", // "Paid"/positive pill bg

  // Coral / rose accent
  coral: "#E09AA0", // fills — progress bar, dots
  coralInk: "#B95E66", // coral used as text (labels) on light
  coralSoft: "#FBE6E7", // pink callout card background
  logoPink: "#F5B8C5", // brand pink for the wordmark on dark backgrounds

  // Headings / ink (near-black green, not navy)
  navy: "#1E2A22", // display headings
  navyMid: "#37443B",
  ink: "#22302A", // body-strong
  body: "#4B5149", // body
  muted: "#676A61", // captions, hints (AA ≥4.5:1 on cream/white)

  // Neutrals / surfaces
  line: "#E7E3D6", // border on cream
  lineSoft: "#EDEBE0", // border inside white cards
  paper: "#F4F1E8", // app background (cream)
  surface: "#FFFFFF", // cards
  neutralPill: "#EAE7DC", // neutral status pill bg

  // Accents (kept)
  gold: "#E7B15C",
  goldInk: "#5A3B0B",
  goldTint: "#F7ECD6",

  // Status
  ok: "#2E5A42",
  okTint: "#D9E5D5",
  warn: "#8A5A00",
  warnTint: "#F7ECD6",
  danger: "#A33A3A",
  dangerTint: "#F7E3E1",
};

// Fonts. Poppins everywhere, to match the Homely website (which is all Poppins).
// The serif identity lives in the wordmark logo, not the type. FONT_SERIF /
// FONT_DISPLAY are kept as aliases so screens don't need touching.
export const FONT = "var(--font-poppins), system-ui, -apple-system, sans-serif";
export const FONT_SERIF = FONT;
export const FONT_DISPLAY = FONT;

export const RADIUS = { sm: 10, md: 14, lg: 20, xl: 24, pill: 999 };
export const SHADOW = {
  card: "0 1px 2px rgba(22,58,43,0.04), 0 10px 30px rgba(22,58,43,0.06)",
  hero: "0 20px 50px rgba(22,58,43,0.18)",
};
