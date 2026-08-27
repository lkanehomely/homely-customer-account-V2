"use client";

import { useEffect, useRef, useState } from "react";
import { C } from "@/lib/theme";

// Playful primitives — animated count-up, a confetti burst, and a streak flame.
// All self-contained (no external libs), and respect prefers-reduced-motion via
// the global CSS rule.

// ── Count-up ─────────────────────────────────────────────────────────────────
export function useCountUp(target, duration = 900) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Guarantee the final value even if rAF is throttled (e.g. the tab is
    // hidden/backgrounded), so the number is never left stuck mid-count.
    const guard = setTimeout(() => setVal(target), duration + 250);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(guard);
    };
  }, [target, duration]);
  return val;
}

// <Count value={1450} format={euro} /> — counts up on mount.
export function Count({ value, format, duration = 900 }) {
  const v = useCountUp(value, duration);
  const shown = Math.round(v);
  return <>{format ? format(shown) : shown.toLocaleString("en-IE")}</>;
}

// ── Confetti ─────────────────────────────────────────────────────────────────
// Bursts whenever `run` changes to a new truthy value. Scoped to its nearest
// positioned ancestor; pieces fall and fade, then clear themselves.
const CONFETTI_COLORS = [C.coral, C.logoPink, C.green, C.gold, "#F5F1E6"];

export function Confetti({ run, count = 44 }) {
  const [pieces, setPieces] = useState([]);
  const timer = useRef(null);
  useEffect(() => {
    if (!run) return;
    const next = Array.from({ length: count }, (_, i) => ({
      id: `${run}-${i}`,
      left: Math.random() * 100,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: Math.random() * 0.25,
      dur: 1.1 + Math.random() * 0.9,
      drift: (Math.random() - 0.5) * 60,
      w: 6 + Math.random() * 5,
      h: 8 + Math.random() * 6,
      round: Math.random() > 0.6,
    }));
    setPieces(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPieces([]), 2400);
    return () => clearTimeout(timer.current);
  }, [run, count]);

  if (!pieces.length) return null;
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 5 }}>
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            position: "absolute",
            top: 0,
            left: `${p.left}%`,
            width: p.w,
            height: p.h,
            background: p.color,
            borderRadius: p.round ? "50%" : 2,
            transform: `translateX(${p.drift}px)`,
            animation: `hm-confetti ${p.dur}s cubic-bezier(.3,.6,.4,1) ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
}

// ── Streak flame ─────────────────────────────────────────────────────────────
export function Flame({ size = 16 }) {
  return (
    <span aria-hidden style={{ display: "inline-block", animation: "hm-flame 1.4s ease-in-out infinite", transformOrigin: "center bottom" }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M12 2c1 3-1 4-1 6a3 3 0 0 0 3 3c1-1 1-2 1-3 2 2 3 4 3 7a6 6 0 1 1-12 0c0-3 2-5 3-6 .5 1 1 1.5 2 1.5-1-3 0-6 1-8.5z" fill={C.coral} />
        <path d="M12 12c.6 1 1.5 1.6 1.5 3a1.6 1.6 0 1 1-3.2 0c0-1 .8-1.6 1.7-3z" fill={C.gold} />
      </svg>
    </span>
  );
}
