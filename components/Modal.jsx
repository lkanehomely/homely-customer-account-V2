"use client";

import { useEffect } from "react";
import { C, FONT_DISPLAY, RADIUS } from "@/lib/theme";

// Lightweight centered modal. Close on backdrop click or Escape.
export default function Modal({ open, onClose, title, icon, children, actions, maxWidth = 420 }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(22,58,43,0.45)", backdropFilter: "blur(2px)", display: "grid", placeItems: "center", zIndex: 100, padding: 20, animation: "hm-fade-up .2s ease both" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{ width: "100%", maxWidth, background: C.surface, borderRadius: RADIUS.xl, padding: 24, boxShadow: "0 24px 60px rgba(22,58,43,0.3)" }}
      >
        {icon && <div style={{ fontSize: 30, marginBottom: 10 }}>{icon}</div>}
        {title && <h2 style={{ margin: "0 0 8px", fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, color: C.navy, letterSpacing: "-0.01em" }}>{title}</h2>}
        <div style={{ fontSize: 14, color: C.body, lineHeight: 1.55 }}>{children}</div>
        {actions && <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>{actions}</div>}
      </div>
    </div>
  );
}
