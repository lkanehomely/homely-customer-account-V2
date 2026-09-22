"use client";

import Link from "next/link";
import { P, PFONT, PRADIUS, PSHADOW } from "@/lib/partnerTheme";

// ── Partner portal UI kit ────────────────────────────────────────────────────
// A navy/white SaaS component set, separate from the customer account's kit so
// the two portals stay visually independent. Same ergonomics (Card, Button,
// Stat, Pill…) so pages read the same way.

export function Card({ children, style, pad = 20, ...rest }) {
  return (
    <div
      style={{
        background: P.surface,
        border: `1px solid ${P.lineSoft}`,
        borderRadius: PRADIUS.lg,
        boxShadow: PSHADOW.card,
        padding: pad,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Button({ children, onClick, variant = "primary", full = false, size = "md", type = "button", disabled = false, href }) {
  const pad = size === "sm" ? "8px 15px" : "11px 20px";
  const fs = size === "sm" ? 13 : 14;
  const styles = {
    primary: { background: P.navy, color: "#fff", border: `1px solid ${P.navy}` },
    green: { background: P.green, color: "#fff", border: `1px solid ${P.green}` },
    ghost: { background: "transparent", color: P.navy, border: `1px solid ${P.line}` },
    subtle: { background: P.navyTint, color: P.navy, border: `1px solid ${P.navyTint}` },
    danger: { background: P.redTint, color: P.red, border: `1px solid ${P.redTint}` },
  }[variant];
  const common = {
    ...styles,
    borderRadius: PRADIUS.md,
    padding: pad,
    fontSize: fs,
    fontWeight: 600,
    fontFamily: PFONT,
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
    if (external) return <a href={href} style={common} target="_blank" rel="noreferrer">{children}</a>;
    return <Link href={href} style={common}>{children}</Link>;
  }
  return <button type={type} onClick={onClick} disabled={disabled} style={common}>{children}</button>;
}

const TONES = {
  green: { bg: P.greenPill, fg: P.greenDark },
  info: { bg: P.blueTint, fg: P.blue },
  navy: { bg: P.navyTint, fg: P.navy },
  muted: { bg: P.neutralPill, fg: P.muted },
  neutral: { bg: P.neutralPill, fg: P.body },
  amber: { bg: P.amberTint, fg: P.amber },
  red: { bg: P.redTint, fg: P.red },
};

export function Pill({ children, tone = "muted" }) {
  const t = TONES[tone] || TONES.muted;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: t.bg, color: t.fg, borderRadius: PRADIUS.pill, padding: "4px 11px", fontSize: 11.5, fontWeight: 600, lineHeight: 1.2 }}>
      {children}
    </span>
  );
}

export function Eyebrow({ children, style, color }) {
  return (
    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: color || P.muted, ...style }}>
      {children}
    </span>
  );
}

export function H({ children, size = 20, style, as = "h2", color }) {
  const Tag = as;
  return (
    <Tag style={{ margin: 0, fontFamily: PFONT, fontWeight: 650, color: color || P.navy, fontSize: size, lineHeight: 1.18, letterSpacing: "-0.015em", ...style }}>
      {children}
    </Tag>
  );
}

export function Figure({ children, size = 30, color, style }) {
  return (
    <div style={{ fontFamily: PFONT, fontWeight: 700, fontSize: size, color: color || P.navy, lineHeight: 1.05, letterSpacing: "-0.02em", ...style }}>
      {children}
    </div>
  );
}

export function Muted({ children, size = 13, style }) {
  return <p style={{ margin: 0, color: P.muted, fontSize: size, lineHeight: 1.55, ...style }}>{children}</p>;
}

export function SectionTitle({ children, action, href, onAction, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, margin: "0 0 14px" }}>
      <div>
        <H size={18}>{children}</H>
        {sub && <div style={{ marginTop: 3, fontSize: 12.5, color: P.muted }}>{sub}</div>}
      </div>
      {action && (href
        ? <Link href={href} style={{ color: P.green, fontSize: 13, fontWeight: 600, textDecoration: "none", fontFamily: PFONT, whiteSpace: "nowrap" }}>{action}</Link>
        : <button type="button" onClick={onAction} style={{ background: "none", border: "none", color: P.green, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: PFONT, whiteSpace: "nowrap" }}>{action}</button>)}
    </div>
  );
}

// KPI tile — eyebrow label, big figure, delta / sub line.
export function Stat({ label, value, sub, delta, deltaTone = "green" }) {
  const dt = TONES[deltaTone] || TONES.green;
  return (
    <div style={{ background: P.surface, border: `1px solid ${P.lineSoft}`, borderRadius: PRADIUS.lg, boxShadow: PSHADOW.card, padding: 18 }}>
      <Eyebrow>{label}</Eyebrow>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 9 }}>
        <Figure size={27}>{value}</Figure>
        {delta && <span style={{ fontSize: 12, fontWeight: 700, color: dt.fg }}>{delta}</span>}
      </div>
      {sub && <div style={{ marginTop: 6, fontSize: 12, color: P.muted }}>{sub}</div>}
    </div>
  );
}

// Slim progress bar (green fill on a navy-tint track).
export function Bar({ pct, tone = "green", height = 8 }) {
  const fill = { green: P.green, navy: P.navy, amber: P.amber }[tone] || P.green;
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div style={{ background: P.navyTint, borderRadius: 999, height, overflow: "hidden" }}>
      <div style={{ width: `${p}%`, height: "100%", background: fill, borderRadius: 999, transition: "width .4s ease" }} />
    </div>
  );
}

// Empty state — shown to a real partner with nothing assigned yet.
export function EmptyState({ title, message, action }) {
  return (
    <div style={{ background: P.surface, border: `1px dashed ${P.line}`, borderRadius: PRADIUS.lg, padding: "48px 28px", textAlign: "center" }}>
      <div style={{ width: 52, height: 52, borderRadius: 14, background: P.navyTint, display: "grid", placeItems: "center", margin: "0 auto 16px" }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={P.navy} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18"/><path d="M5 21V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v16"/><path d="M14 9h4a1 1 0 0 1 1 1v11"/><path d="M8 8h2M8 12h2M8 16h2"/></svg>
      </div>
      <H size={18} style={{ marginBottom: 6 }}>{title}</H>
      <Muted style={{ maxWidth: 420, margin: "0 auto" }}>{message}</Muted>
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </div>
  );
}

export function euro(n, { compact = false } = {}) {
  if (n == null || isNaN(n)) return "—";
  if (compact && Math.abs(n) >= 1000) {
    if (Math.abs(n) >= 1_000_000) return "€" + (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1) + "M";
    return "€" + Math.round(n / 1000) + "k";
  }
  return "€" + Math.round(n).toLocaleString("en-IE");
}

export function fmtDate(d) {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (isNaN(dt)) return "—";
  return dt.toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });
}
