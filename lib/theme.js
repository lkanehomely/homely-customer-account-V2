// Homely brand tokens — sampled from the live site (homely-website.vercel.app)
// so the account merges seamlessly. Primary green #176B43, Poppins throughout.
// When this drops into the Homely repo, point components at that repo's tokens
// instead — the names below are chosen to map cleanly.

export const C = {
  // Greens (primary brand)
  green: "#176B43", // primary — buttons, active states
  greenDark: "#0F4E30", // hover / pressed
  greenTint: "#E8F1EC", // soft surface behind green content
  greenMid: "#4FA37B", // rings, secondary accents

  // Navy (headings / display)
  navy: "#0A1338", // primary heading colour
  navyMid: "#1F2F6B", // secondary heading / links-on-tint

  // Neutrals
  ink: "#14161C", // body text
  body: "#3A3D45", // muted body
  muted: "#6E7178", // captions, hints
  line: "#E6E8E6", // borders / dividers
  paper: "#F6F7F6", // app background
  surface: "#FFFFFF", // cards

  // Accents
  gold: "#F4C572", // milestone / celebration
  goldInk: "#5A3B0B",
  goldTint: "#FBF1DE",

  // Status
  ok: "#176B43",
  okTint: "#E8F1EC",
  warn: "#8A5A00",
  warnTint: "#FBF1DE",
  danger: "#A32D2D",
  dangerTint: "#FCEBEB",
};

// Font stacks. Poppins is loaded via next/font in app/layout.jsx and exposed as
// the CSS variable --font-poppins.
export const FONT = "var(--font-poppins), system-ui, -apple-system, sans-serif";
export const FONT_DISPLAY = FONT; // Homely uses Poppins for display too

// Shared radii / shadow so screens feel like one system.
export const RADIUS = { sm: 10, md: 14, lg: 20, pill: 999 };
export const SHADOW = {
  card: "0 1px 2px rgba(10,19,56,0.04), 0 8px 24px rgba(10,19,56,0.05)",
};
