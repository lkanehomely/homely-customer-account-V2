"use client";

import { useEffect, useId, useRef } from "react";
import { C, FONT_DISPLAY, RADIUS } from "@/lib/theme";

// Lightweight centered modal. Closes on backdrop click or Escape, moves focus in
// on open and restores it on close, locks background scroll, and labels itself
// by its title for screen readers.
export default function Modal({ open, onClose, title, icon, children, actions, maxWidth = 420 }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const lastFocused = useRef(null);

  useEffect(() => {
    if (!open) return;
    lastFocused.current = document.activeElement;
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Move focus into the dialog (first focusable, else the panel).
    const focusable = panelRef.current?.querySelector("button, a[href], input, [tabindex]");
    (focusable || panelRef.current)?.focus?.();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lastFocused.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(22,58,43,0.45)", backdropFilter: "blur(2px)", display: "grid", placeItems: "center", zIndex: 100, padding: 20, animation: "hm-fade-up .2s ease both" }}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        style={{ width: "100%", maxWidth, background: C.surface, borderRadius: RADIUS.xl, padding: 24, boxShadow: "0 24px 60px rgba(22,58,43,0.3)", outline: "none" }}
      >
        {icon && <div style={{ fontSize: 30, marginBottom: 10 }} aria-hidden>{icon}</div>}
        {title && <h2 id={titleId} style={{ margin: "0 0 8px", fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 600, color: C.navy, letterSpacing: "-0.01em" }}>{title}</h2>}
        <div style={{ fontSize: 14, color: C.body, lineHeight: 1.55 }}>{children}</div>
        {actions && <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>{actions}</div>}
      </div>
    </div>
  );
}
