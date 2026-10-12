// Homely account — brand-book tokens (October 2026 rebuild).
// Direction from the Homely Brand Book: navy wordmark + headings, Homely green as
// the single action colour, forest / deep-green dark grounds, a warm cream base,
// and a Lora serif display face. Everything squared (2px), flat, border-defined.
// No pills, no coral, no shadows. Token NAMES stay stable (screens reference
// C.green, C.navy, C.paper…) so the whole app reskins from this one file.

export const C = {
  // Greens — green is THE one action colour (buttons, links, eyebrows on light)
  green: "#176B43", // primary — buttons, active, links, brand action
  greenDark: "#135537", // hover / pressed (figure green)
  greenDeep: "#0E3826", // sidebar / dark sections / closing band
  greenTint: "#ECF7F0", // pale green surface
  greenMid: "#6FBD92", // mint — accent / eyebrow on dark grounds
  sage: "#9FB4A6", // muted text on dark green
  sagePill: "#D7EBDE", // "Paid"/positive pill bg

  // Legacy "coral" accent is retired from the site palette — repointed to the
  // green family so any remaining coral-named usages read on-brand.
  coral: "#6FBD92", // fills — progress, dots (now mint)
  coralInk: "#135537", // on-light accent text (now deep green)
  coralSoft: "#ECF7F0", // callout card background (now pale green)
  logoPink: "#FFFFFF", // wordmark on dark grounds is WHITE, never pink

  // Headings / ink — navy headings, near-black ink body (brand book)
  navy: "#0A1338", // Homely navy — display headings on light grounds
  navyMid: "#22304F",
  ink: "#14161C", // body-strong / headings fallback
  body: "#3D444C", // body copy
  muted: "#6B7178", // captions, hints (AA ≥4.5:1 on cream/white)

  // Neutrals / surfaces
  line: "#E5DFD2", // border on cream
  lineSoft: "#EDE8DC", // border inside white cards
  paper: "#FAF7F1", // app background (cream)
  surface: "#FFFFFF", // cards / white sections
  neutralPill: "#EEE9DE", // neutral status tag bg

  // Accents (status only)
  gold: "#E7B15C",
  goldInk: "#5A3B0B",
  goldTint: "#F7ECD6",

  // Status
  ok: "#176B43",
  okTint: "#D7EBDE",
  warn: "#8A5A00",
  warnTint: "#F7ECD6",
  danger: "#A33A3A",
  dangerTint: "#F7E3E1",
};

// Fonts. Poppins body + Lora serif display, matched to the marketing site so the
// customer account and back-office share one typographic identity. Headings and
// figures (H, FONT_DISPLAY, Figure) render in Lora; labels/eyebrows are Poppins
// Medium, sentence case.
export const FONT = "var(--font-poppins), system-ui, -apple-system, sans-serif";
export const FONT_SERIF = "var(--font-lora), Georgia, 'Times New Roman', serif";
export const FONT_DISPLAY = FONT_SERIF;

// Brand book: everything squared. Buttons have 2px corners, cards and tags are
// squared too — no pills, no rounded cards. One source of truth, so every token
// resolves to the same 2px square.
export const RADIUS = { sm: 2, md: 2, lg: 2, xl: 2, pill: 2 };
// Flat, border-defined surfaces. Brand book: no shadows.
export const SHADOW = {
  card: "none",
  hero: "none",
};
