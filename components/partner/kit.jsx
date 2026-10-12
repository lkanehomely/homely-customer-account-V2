"use client";

import { useState } from "react";
import Link from "next/link";
import { P, PFONT, PSERIF, PRADIUS } from "@/lib/partnerTheme";
import { getDocumentUrl } from "@/lib/partners";

// ── Partner portal UI kit ────────────────────────────────────────────────────
// Homely marketing-site styling: Lora serif headings, Poppins body, forest green
// on cream, SQUARED corners (2px), flat border-defined surfaces. No rounded
// pills, no soft shadows.

export function Card({ children, style, pad = 22, ...rest }) {
  return (
    <div style={{ background: P.surface, border: `1px solid ${P.lineSoft}`, borderRadius: PRADIUS.md, padding: pad, ...style }} {...rest}>
      {children}
    </div>
  );
}

export function Button({ children, onClick, variant = "primary", full = false, size = "md", type = "button", disabled = false, href }) {
  const pad = size === "sm" ? "8px 16px" : "11px 22px";
  const fs = size === "sm" ? 13 : 14;
  const styles = {
    primary: { background: P.green, color: "#fff", border: `1px solid ${P.green}` },
    dark: { background: P.greenDark, color: "#fff", border: `1px solid ${P.greenDark}` },
    ghost: { background: "transparent", color: P.ink, border: `1px solid ${P.line}` },
    subtle: { background: P.greenTint, color: P.greenDeep, border: `1px solid ${P.greenTint}` },
    danger: { background: "#fff", color: P.red, border: `1px solid ${P.line}` },
  }[variant];
  const common = {
    ...styles, borderRadius: PRADIUS.pill, padding: pad, fontSize: fs, fontWeight: 500, fontFamily: PFONT,
    letterSpacing: "0.01em", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
    width: full ? "100%" : "auto", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    textDecoration: "none", transition: "background .15s ease",
  };
  if (href) {
    const external = href.startsWith("http") || href.startsWith("mailto");
    if (external) return <a href={href} style={common} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{children}</a>;
    return <Link href={href} style={common}>{children}</Link>;
  }
  return <button type={type} onClick={onClick} disabled={disabled} style={common}>{children}</button>;
}

const TONES = {
  green: { bg: P.greenPill, fg: P.greenDeep },
  info: { bg: P.blueTint, fg: P.blue },
  amber: { bg: P.amberTint, fg: P.amber },
  red: { bg: P.redTint, fg: P.red },
  muted: { bg: P.neutralPill, fg: P.muted },
  neutral: { bg: P.neutralPill, fg: P.body },
};

// Squared status tag (no rounded pill).
export function Tag({ children, tone = "muted" }) {
  const t = TONES[tone] || TONES.muted;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: t.bg, color: t.fg, borderRadius: PRADIUS.pill,
      padding: "4px 10px", fontSize: 11, fontWeight: 600, lineHeight: 1.2, letterSpacing: "0.02em" }}>
      {children}
    </span>
  );
}
export const Pill = Tag; // alias

// Brand book: labels are Poppins Medium, sentence case. No uppercase tracking.
export function Eyebrow({ children, style, color }) {
  return (
    <span style={{ fontSize: 12.5, fontWeight: 500, color: color || P.green, ...style }}>
      {children}
    </span>
  );
}

export function H({ children, size = 22, style, as = "h2", color, serif = true }) {
  const Tag2 = as;
  return (
    <Tag2 style={{ margin: 0, fontFamily: serif ? PSERIF : PFONT, fontWeight: serif ? 500 : 600, color: color || P.navy,
      fontSize: size, lineHeight: 1.15, letterSpacing: serif ? "-0.01em" : "-0.005em", ...style }}>
      {children}
    </Tag2>
  );
}

// Big figure, serif, editorial (matches the site's Lora display).
export function Figure({ children, size = 30, color, style }) {
  return (
    <div style={{ fontFamily: PSERIF, fontWeight: 500, fontSize: size, color: color || P.ink, lineHeight: 1.05, letterSpacing: "-0.02em", ...style }}>
      {children}
    </div>
  );
}

export function Muted({ children, size = 13, style }) {
  return <p style={{ margin: 0, color: P.muted, fontSize: size, lineHeight: 1.6, ...style }}>{children}</p>;
}

export function SectionTitle({ children, action, href, onAction, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, margin: "0 0 14px" }}>
      <div>
        <H size={19}>{children}</H>
        {sub && <div style={{ marginTop: 4, fontSize: 12.5, color: P.muted }}>{sub}</div>}
      </div>
      {action && (href
        ? <Link href={href} style={{ color: P.green, fontSize: 13, fontWeight: 600, textDecoration: "none", fontFamily: PFONT, whiteSpace: "nowrap" }}>{action}</Link>
        : <button type="button" onClick={onAction} style={{ background: "none", border: "none", color: P.green, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: PFONT, whiteSpace: "nowrap" }}>{action}</button>)}
    </div>
  );
}

// KPI tile, eyebrow label, big serif figure, sub line.
export function Stat({ label, value, sub, delta, deltaTone = "green" }) {
  const dt = TONES[deltaTone] || TONES.green;
  return (
    <div style={{ background: P.surface, border: `1px solid ${P.lineSoft}`, borderRadius: PRADIUS.md, padding: "18px 20px" }}>
      <Eyebrow color={P.muted}>{label}</Eyebrow>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <Figure size={28}>{value}</Figure>
        {delta && <span style={{ fontSize: 12, fontWeight: 600, color: dt.fg, fontFamily: PFONT }}>{delta}</span>}
      </div>
      {sub && <div style={{ marginTop: 6, fontSize: 12, color: P.muted }}>{sub}</div>}
    </div>
  );
}

// Slim progress bar (squared).
export function Bar({ pct, tone = "green", height = 6 }) {
  const fill = { green: P.green, dark: P.greenDark, amber: P.amber }[tone] || P.green;
  const p = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div style={{ background: P.surfaceAlt, borderRadius: PRADIUS.sm, height, overflow: "hidden", border: `1px solid ${P.lineSoft}` }}>
      <div style={{ width: `${p}%`, height: "100%", background: fill, transition: "width .4s ease" }} />
    </div>
  );
}

// Tabs, squared underline tabs.
export function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display: "flex", gap: 2, borderBottom: `1px solid ${P.line}`, marginBottom: 20, overflowX: "auto" }}>
      {tabs.map((t) => {
        const on = t.id === active;
        return (
          <button key={t.id} type="button" onClick={() => onChange(t.id)}
            style={{ border: "none", background: "none", cursor: "pointer", fontFamily: PFONT, fontSize: 13.5, fontWeight: on ? 600 : 500,
              color: on ? P.ink : P.muted, padding: "10px 16px", borderBottom: `2px solid ${on ? P.green : "transparent"}`, marginBottom: -1, whiteSpace: "nowrap" }}>
            {t.label}{typeof t.count === "number" ? <span style={{ color: P.muted, fontWeight: 500 }}> · {t.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <div style={{ background: P.surface, border: `1px solid ${P.line}`, borderRadius: PRADIUS.md, padding: "48px 28px", textAlign: "center" }}>
      <div style={{ width: 48, height: 48, borderRadius: PRADIUS.sm, background: P.greenTint, display: "grid", placeItems: "center", margin: "0 auto 16px" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={P.greenDeep} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18"/><path d="M5 21V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v16"/><path d="M14 9h4a1 1 0 0 1 1 1v11"/><path d="M8 8h2M8 12h2M8 16h2"/></svg>
      </div>
      <H size={18} style={{ marginBottom: 6 }}>{title}</H>
      <Muted style={{ maxWidth: 440, margin: "0 auto" }}>{message}</Muted>
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </div>
  );
}

// Download a data-room file via a short-lived signed URL. Shows "Unavailable"
// when there's no stored file yet (e.g. sample documents).
export function DownloadButton({ path }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const onClick = async () => {
    setErr(false); setBusy(true);
    try { const url = await getDocumentUrl(path); if (url) window.open(url, "_blank", "noopener"); else setErr(true); }
    finally { setBusy(false); }
  };
  return (
    <button type="button" onClick={onClick} disabled={busy}
      title={err ? "This document isn't available to download yet" : "Download"}
      style={{ border: `1px solid ${P.line}`, background: "#fff", color: err ? P.muted : P.ink, fontSize: 12.5, fontWeight: 500,
        padding: "8px 16px", borderRadius: PRADIUS.pill, cursor: busy ? "default" : "pointer", fontFamily: PFONT, whiteSpace: "nowrap" }}>
      {busy ? "…" : err ? "Unavailable" : "Download"}
    </button>
  );
}

export function euro(n, { compact = false } = {}) {
  if (n == null || isNaN(n)) return "–";
  if (compact && Math.abs(n) >= 1000) {
    if (Math.abs(n) >= 1_000_000) return "€" + (n / 1_000_000).toFixed(Math.abs(n) % 1_000_000 === 0 ? 0 : 2).replace(/\.?0+$/, "") + "M";
    return "€" + Math.round(n / 1000) + "k";
  }
  return "€" + Math.round(n).toLocaleString("en-IE");
}

export function fmtDate(d, { month = "short" } = {}) {
  if (!d) return "–";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (isNaN(dt)) return "–";
  return dt.toLocaleDateString("en-IE", { day: "numeric", month, year: "numeric" });
}
