// ── PARTNER PORTAL — design tokens ───────────────────────────────────────────
// The investor / development-partner portal is a deliberately different surface
// from the customer account: a crisp, corporate SaaS look in NAVY + WHITE with
// GREEN accents, versus the customer side's warm cream/forest editorial style.
// Keeping its palette in its own file (P.*) means the two portals never bleed
// into each other, and the partner side can be reskinned independently.

export const P = {
  // Navy — the spine of the portal (sidebar, headings, primary surfaces)
  navyDeep: "#081B33", // sidebar / darkest ground
  navy: "#0E2747", // brand navy — headings, primary buttons
  navyMid: "#1C3D64", // hover / secondary
  navySoft: "#2B4E78", // borders on dark, muted dark text
  navyTint: "#EAF0F7", // pale navy surface / active nav on light

  // Ink / text (cool grey-navy, not the warm greens of the customer side)
  ink: "#0F1E33", // strong body
  body: "#41526A", // body
  muted: "#6B7C93", // captions, hints (AA on white / paper)
  faint: "#94A2B5", // eyebrows on dark

  // Green — the accent (progress, positive, calls to action highlights)
  green: "#159A62", // primary accent
  greenDark: "#0E7A4C", // hover / text-on-light
  greenBright: "#1FB877", // rings, charts, highlights on navy
  greenTint: "#E6F5EE", // pale positive surface
  greenPill: "#D6EEE0", // positive pill bg

  // Neutrals / surfaces
  line: "#E3E8EF", // border on paper
  lineSoft: "#EEF2F7", // border inside white cards
  paper: "#F4F7FB", // app background (cool off-white)
  surface: "#FFFFFF", // cards
  surfaceAlt: "#F8FAFC", // striped rows / inset panels
  neutralPill: "#EDF1F6", // neutral pill bg

  // Status
  amber: "#B7791F",
  amberTint: "#FBF0DA",
  red: "#C0453B",
  redTint: "#FBE7E4",
  blue: "#2E6BB8",
  blueTint: "#E6EFF9",
};

export const PFONT = "var(--font-poppins), system-ui, -apple-system, sans-serif";
export const PRADIUS = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 };
export const PSHADOW = {
  card: "0 1px 2px rgba(8,27,51,0.05), 0 8px 24px rgba(8,27,51,0.06)",
  raised: "0 10px 34px rgba(8,27,51,0.12)",
  nav: "0 20px 50px rgba(8,27,51,0.30)",
};
