// Homely wordmark. The serif "Homely" logo is a solid-colour transparent PNG
// (public/homely-logo.png, the canonical asset from the Homely website), rendered
// as a CSS mask so it can be tinted to any brand colour. Brand book: navy on light
// grounds, white on forest, green and navy. Never pink.

const RATIO = 1764 / 495; // wordmark aspect ratio

export default function Logo({ height = 24, color = "#0A1338" }) {
  const width = Math.round(height * RATIO);
  return (
    <span
      role="img"
      aria-label="Homely"
      style={{
        display: "inline-block",
        height,
        width,
        background: color,
        WebkitMaskImage: "url(/homely-logo.png)",
        maskImage: "url(/homely-logo.png)",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskPosition: "left center",
        maskPosition: "left center",
      }}
    />
  );
}
