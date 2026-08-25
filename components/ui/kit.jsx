"use client";

import { C, FONT, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";

// Small shared UI kit so every screen reads as one system. Deliberately plain
// inline-styled (matching the prototype's approach) — trivial to swap for the
// Homely repo's component library on merge.

export function Card({ children, style, pad = 16, ...rest }) {
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${C.line}`,
        borderRadius: RADIUS.lg,
        boxShadow: SHADOW.card,
        padding: pad,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  full = false,
  size = "md",
  type = "button",
  disabled = false,
  href,
}) {
  const pad = size === "sm" ? "8px 14px" : "12px 18px";
  const fs = size === "sm" ? 13 : 14.5;
  const styles = {
    primary: { background: C.green, color: "#fff", border: `1px solid ${C.green}` },
    dark: { background: C.navy, color: "#fff", border: `1px solid ${C.navy}` },
    ghost: { background: "transparent", color: C.green, border: `1px solid ${C.line}` },
    subtle: { background: C.greenTint, color: C.greenDark, border: `1px solid ${C.greenTint}` },
  }[variant];
  const common = {
    ...styles,
    borderRadius: RADIUS.pill,
    padding: pad,
    fontSize: fs,
    fontWeight: 600,
    fontFamily: FONT,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.55 : 1,
    width: full ? "100%" : "auto",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    textDecoration: "none",
    transition: "filter .15s ease",
  };
  if (href) {
    return (
      <a href={href} style={common} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={common}>
      {children}
    </button>
  );
}

const TONES = {
  ok: { bg: C.okTint, fg: C.green },
  info: { bg: C.greenTint, fg: C.greenDark },
  muted: { bg: C.paper, fg: C.muted },
  danger: { bg: C.dangerTint, fg: C.danger },
  gold: { bg: C.goldTint, fg: C.goldInk },
  navy: { bg: "#EAECF5", fg: C.navyMid },
};

export function Pill({ children, tone = "muted" }) {
  const t = TONES[tone] || TONES.muted;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        background: t.bg,
        color: t.fg,
        borderRadius: RADIUS.pill,
        padding: "4px 10px",
        fontSize: 11.5,
        fontWeight: 600,
        lineHeight: 1.2,
      }}
    >
      {children}
    </span>
  );
}

export function H({ children, size = 18, style }) {
  return (
    <h2
      style={{
        margin: 0,
        fontFamily: FONT_DISPLAY,
        fontWeight: 600,
        color: C.navy,
        fontSize: size,
        letterSpacing: "-0.01em",
        ...style,
      }}
    >
      {children}
    </h2>
  );
}

export function Muted({ children, size = 13, style }) {
  return (
    <p style={{ margin: 0, color: C.muted, fontSize: size, lineHeight: 1.5, ...style }}>
      {children}
    </p>
  );
}

export function SectionTitle({ children, action, onAction }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        margin: "0 0 10px",
      }}
    >
      <span
        style={{
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: C.muted,
        }}
      >
        {children}
      </span>
      {action && (
        <button
          type="button"
          onClick={onAction}
          style={{
            background: "none",
            border: "none",
            color: C.green,
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: FONT,
          }}
        >
          {action}
        </button>
      )}
    </div>
  );
}

export function euro(n) {
  return "€" + Math.round(n).toLocaleString("en-IE");
}
