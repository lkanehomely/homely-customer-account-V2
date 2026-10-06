// ── PARTNER PORTAL — design tokens ───────────────────────────────────────────
// Matched to the Homely marketing site (homely-website): Lora serif display,
// Poppins body, forest-green accents on a warm cream ground, and SQUARED corners
// (2px) with flat, border-defined surfaces — no rounded pills, no soft drop
// shadows. Kept in its own file (P.*) so the portal can be tuned independently.
//
// Exact values sampled from the live site:
//   ink #14161C · green #176B43 (deep #135537, darkest #0E3826) · cream #FAF7F1

export const P = {
  // Ink / text
  ink: "#14161C", // headings + strong text
  body: "#3D444C", // body copy
  muted: "#6B7178", // captions, secondary
  faint: "#9BA1A7", // faint labels

  // Brand accent — NAVY (token names kept as green* so the whole kit reskins
  // from here; values are navy). Cream ground + Lora serif are unchanged.
  green: "#14315C", // primary — buttons, active, links
  greenDeep: "#0E2747", // eyebrows / hover
  greenDark: "#0B1E38", // darkest — sidebar / dark sections
  greenBright: "#6BA0E0", // accent on dark grounds
  greenTint: "#EAF0F8", // pale navy surface
  greenPill: "#D9E6F5", // positive/brand tag bg

  // Grounds / surfaces
  paper: "#FAF7F1", // app background (cream)
  surface: "#FFFFFF", // cards
  surfaceAlt: "#F5F1E8", // inset / striped rows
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

// Rounded to match the Homely marketing site: small rects get a soft 10px,
// cards rounded-2xl (16px), buttons & tags use `pill` (999). Keep sm as the
// small-rect token — components that want pill shape reference `pill`.
export const PRADIUS = { sm: 10, md: 16, lg: 20, xl: 24, pill: 999 };

// Flat by default; a single restrained lift for raised surfaces.
export const PSHADOW = {
  card: "none",
  raised: "0 10px 30px rgba(20,22,28,0.10)",
  nav: "0 20px 50px rgba(14,56,38,0.30)",
};
