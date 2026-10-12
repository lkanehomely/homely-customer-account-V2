// RingHouse, the signature Homely progress piece. A segmented ring around a
// house that fills as rent-to-own payments accrue; closes into a solid ring with
// a filled house at completion. Reused on the dashboard, journey and milestones.
// Ported from the approved prototype, re-skinned to Homely brand tokens.

const PALETTES = {
  // green on light, default
  green: { track: "#D7EBDE", fill: "#176B43", house: "#0A1338", done: "#176B43", door: "#ECF7F0" },
  plain: { track: "#E5DFD2", fill: "#176B43", house: "#0A1338", done: "#176B43", door: "#FFFFFF" },
  gold: { track: "#F2DCAE", fill: "#8A5A00", house: "#5A3B0B", done: "#5A3B0B", door: "#FBF1DE" },
  onDark: { track: "#2E5A47", fill: "#6FBD92", house: "#F3EFE7", done: "#6FBD92", door: "#0E3826" },
  // mint ring on the forest-green hero banner (brand: mint is the accent on dark)
  coral: { track: "#2E5A47", fill: "#6FBD92", house: "#F3EFE7", done: "#6FBD92", door: "#062017" },
};

export default function RingHouse({ n = 0, total = 48, palette = "green", size = 210 }) {
  const P = PALETTES[palette] || PALETTES.green;

  const cx = 120;
  const cy = 120;
  const r = 92;
  const sw = 7;
  const startDeg = 210;
  const sweepDeg = 300;
  const gapDeg = total > 40 ? 1.6 : 2.4;
  const complete = n >= total;
  const segmented = size >= 130;

  const pt = (deg) => {
    const t = (deg * Math.PI) / 180;
    return [cx + r * Math.sin(t), cy - r * Math.cos(t)];
  };
  const arcD = (a, b) => {
    const p1 = pt(a);
    const p2 = pt(b);
    const large = b - a > 180 ? 1 : 0;
    return `M${p1[0].toFixed(2)} ${p1[1].toFixed(2)} A${r} ${r} 0 ${large} 1 ${p2[0].toFixed(
      2
    )} ${p2[1].toFixed(2)}`;
  };

  const ring = [];
  if (complete) {
    ring.push(
      <circle key="closed" cx={cx} cy={cy} r={r} fill="none" stroke={P.fill} strokeWidth={sw} />
    );
  } else if (segmented) {
    const seg = sweepDeg / total;
    for (let i = 0; i < total; i++) {
      const a = startDeg + i * seg + gapDeg / 2;
      const b = startDeg + (i + 1) * seg - gapDeg / 2;
      ring.push(
        <path
          key={i}
          d={arcD(a, b)}
          fill="none"
          stroke={i < n ? P.fill : P.track}
          strokeWidth={sw}
          strokeLinecap="round"
          style={{ transition: "stroke 200ms ease" }}
        />
      );
    }
  } else {
    ring.push(
      <path
        key="track"
        d={arcD(startDeg, startDeg + sweepDeg)}
        fill="none"
        stroke={P.track}
        strokeWidth={sw}
        strokeLinecap="round"
      />
    );
    if (n > 0) {
      ring.push(
        <path
          key="fill"
          d={arcD(startDeg, startDeg + (sweepDeg * n) / total)}
          fill="none"
          stroke={P.fill}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      );
    }
  }

  const line = complete ? P.done : P.house;

  return (
    <svg
      viewBox="0 0 240 240"
      width={size}
      height={size}
      role="img"
      aria-label={
        complete
          ? "Completed circle around a filled house, home owned"
          : `Progress circle, ${n} of ${total} payments made`
      }
    >
      {ring}
      <polyline
        points="78,122 120,84 162,122"
        fill="none"
        stroke={line}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transition: "stroke 300ms ease" }}
      />
      <path
        d="M88 122 L88 164 L152 164 L152 122"
        fill={complete ? P.done : "none"}
        stroke={line}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transition: "fill 300ms ease, stroke 300ms ease" }}
      />
      <rect
        x={112}
        y={142}
        width={16}
        height={22}
        rx={1.5}
        fill={complete ? P.door : "none"}
        stroke={complete ? P.door : P.house}
        strokeWidth={2.5}
      />
    </svg>
  );
}
