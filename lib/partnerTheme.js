// ── PARTNER PORTAL — design tokens ───────────────────────────────────────────
// Aligned to the Homely Brand Book (October 2026): navy wordmark + headings,
// Homely green as the single action colour, forest / deep-green dark grounds, a
// warm cream base, Lora serif display + Poppins body. Everything squared (2px),
// flat and border-defined. No pills, no shadows. The partner portal shares the
// site palette so it reads as one brand with the customer account and back-office;
// kept in its own file (P.*) so it can still be tuned independently.
//
//   navy #0A1338 (headings) · green #176B43 (action; deep #0E3826, forest #062017)
//   ink #14161C · cream #FAF7F1

export const P = {
  // Ink / text
  navy: "#0A1338", // headings + strong display (brand navy)
  ink: "#14161C", // body-strong
  body: "#3D444C", // body copy
  muted: "#6B7178", // captions, secondary
  faint: "#9BA1A7", // faint labels

  // Brand accent — Homely green is the one action colour (buttons, links, active).
  // Token names kept as green* so the whole kit reskins from here.
  green: "#176B43", // primary — buttons, active, links
  greenDeep: "#0E3826", // eyebrows on light / hover / dark sections
  greenDark: "#062017", // darkest (forest) — sidebar / dark sections
  greenBright: "#6FBD92", // mint — accent on dark grounds
  greenTint: "#ECF7F0", // pale green surface
  greenPill: "#D7EBDE", // positive/brand tag bg

  // Grounds / surfaces
  paper: "#FAF7F1", // app background (cream)
  surface: "#FFFFFF", // cards
  surfaceAlt: "#F3EDE2", // inset / striped rows (sand)
  cream: "#FAF7F1",

  // Lines
  line: "#E5DFD2", // border on cream
  lineSoft: "#EDE8DC", // border inside white cards
  lineDark: "rgba(255,255,255,0.10)", // border on dark ground

  // On the dark-green sidebar
  onDark: "#F3EFE7",
  onDarkMuted: "#9FB4A6",

  // Status
  amber: "#8A6410", amberTint: "#F5EAD2",
  red: "#A6392F", redTint: "#F3E1DE",
  blue: "#245E9E", blueTint: "#E4EDF7",
  neutralPill: "#EEE9DE",
};

export const PFONT = "var(--font-poppins), system-ui, -apple-system, sans-serif";
export const PSERIF = "var(--font-lora), Georgia, 'Times New Roman', serif";

// Brand book: everything squared. Buttons, cards and tags all get 2px corners —
// no pills, no rounded cards. Every token resolves to the same 2px square.
export const PRADIUS = { sm: 2, md: 2, lg: 2, xl: 2, pill: 2 };

// Flat, border-defined surfaces. Brand book: no shadows. One restrained lift is
// kept for the mobile nav drawer only (a functional overlay, not a card shadow).
export const PSHADOW = {
  card: "none",
  raised: "none",
  nav: "0 20px 50px rgba(6,32,23,0.28)",
};
