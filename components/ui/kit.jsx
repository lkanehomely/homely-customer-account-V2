"use client";

import Link from "next/link";
import { C, FONT, FONT_DISPLAY, RADIUS, SHADOW } from "@/lib/theme";

// Shared UI kit — Design System v2. Serif display, forest/coral palette.

export function Card({ children, style, pad = 18, ...rest }) {
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${C.lineSoft}`,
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
  // Match the Homely marketing site: medium weight, generous horizontal
  // padding (h-9 px-4 for sm, h-11 px-6 for md), 14px type throughout.
  const pad = size === "sm" ? "7px 16px" : "11px 24px";
  const fs = 14;
  const styles = {
    primary: { background: C.green, color: "#fff", border: `1px solid ${C.green}` },
    dark: { background: C.greenDeep, color: "#fff", border: `1px solid ${C.greenDeep}` },
    cream: { background: "#fff", color: C.green, border: `1px solid #fff` },
    ghost: { background: "transparent", color: C.green, border: `1px solid ${C.line}` },
    subtle: { background: C.greenTint, color: C.greenDark, border: `1px solid ${C.greenTint}` },
    coral: { background: C.coral, color: "#5b2a2f", border: `1px solid ${C.coral}` },
  }[variant];
  const common = {
    ...styles,
    borderRadius: RADIUS.pill,
    padding: pad,
    fontSize: fs,
    fontWeight: 500,
    fontFamily: FONT,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    width: full ? "100%" : "auto",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    textDecoration: "none",
    transition: "filter .15s ease",
  };
  if (href) {
    const external = href.startsWith("http");
    const protocol = href.startsWith("mailto:") || href.startsWith("tel:");
    if (external) {
      return <a href={href} style={common} target="_blank" rel="noreferrer">{children}</a>;
    }
    if (protocol) {
      return <a href={href} style={common}>{children}</a>;
    }
    // Internal links use next/link for client-side nav (no full reload / auth flash).
    return <Link href={href} style={common}>{children}</Link>;
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={common}>
      {children}
    </button>
  );
}

const TONES = {
  ok: { bg: C.sagePill, fg: C.green },
  info: { bg: C.greenTint, fg: C.greenDark },
  muted: { bg: C.neutralPill, fg: C.muted },
  neutral: { bg: C.neutralPill, fg: C.body },
  danger: { bg: C.dangerTint, fg: C.danger },
  gold: { bg: C.goldTint, fg: C.goldInk },
  coral: { bg: C.coralSoft, fg: C.coralInk },
  navy: { bg: "#E5E9E3", fg: C.navyMid },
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
        padding: "4px 12px",
        fontSize: 12,
        fontWeight: 600,
        lineHeight: 1.2,
      }}
    >
      {children}
    </span>
  );
}

export function Eyebrow({ children, style }) {
  return <span className="hm-eyebrow" style={style}>{children}</span>;
}

export function H({ children, size = 20, style, as = "h2" }) {
  const Tag = as;
  return (
    <Tag
      style={{
        margin: 0,
        fontFamily: FONT_DISPLAY,
        fontWeight: 600,
        color: C.navy,
        fontSize: size,
        lineHeight: 1.18,
        letterSpacing: "-0.015em",
        ...style,
      }}
    >
      {children}
    </Tag>
  );
}

// Big figure (for stat tiles, e.g. €1,450)
export function Figure({ children, size = 30, color, style }) {
  return (
    <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: size, color: color || C.navy, lineHeight: 1.05, letterSpacing: "-0.02em", ...style }}>
      {children}
    </div>
  );
}

export function Muted({ children, size = 13, style }) {
  return <p style={{ margin: 0, color: C.muted, fontSize: size, lineHeight: 1.55, ...style }}>{children}</p>;
}

export function SectionTitle({ children, action, onAction, href }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", margin: "0 0 12px" }}>
      <H size={18}>{children}</H>
      {action &&
        (href ? (
          <a href={href} style={{ color: C.green, fontSize: 13, fontWeight: 600, textDecoration: "none", fontFamily: FONT }}>{action}</a>
        ) : (
          <button type="button" onClick={onAction} style={{ background: "none", border: "none", color: C.green, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: FONT }}>{action}</button>
        ))}
    </div>
  );
}

// A stat tile: eyebrow label + big serif figure + sub-line.
export function Stat({ label, value, sub, info }) {
  return (
    <div style={{ background: C.surface, border: `1px solid ${C.lineSoft}`, borderRadius: RADIUS.lg, boxShadow: SHADOW.card, padding: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 8 }}>
        <Eyebrow>{label}</Eyebrow>
        {info && <span title={info} style={{ color: C.muted, fontSize: 11, cursor: "help" }}>ⓘ</span>}
      </div>
      <Figure size={28}>{value}</Figure>
      {sub && <div style={{ marginTop: 6, fontSize: 12, color: C.muted }}>{sub}</div>}
    </div>
  );
}

export function euro(n) {
  return "€" + Math.round(n).toLocaleString("en-IE");
}
