// Shared shell for /privacy and /terms. Minimal top bar + readable body.
// Public pages (no auth), so this doesn't go through AccountShell.

import Link from "next/link";
import Logo from "@/components/brand/Logo";
import { C, FONT, FONT_DISPLAY } from "@/lib/theme";

export default function LegalPage({ title, lastUpdated, children }) {
  return (
    <div style={{ background: C.paper, color: C.ink, fontFamily: FONT, minHeight: "100vh" }}>
      {/* Top bar */}
      <header style={{ borderBottom: `1px solid ${C.line}`, background: C.surface }}>
        <div style={{ maxWidth: 920, margin: "0 auto", padding: "18px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/" style={{ textDecoration: "none", display: "inline-flex" }}>
            <Logo height={22} color={C.navy} />
          </Link>
          <Link href="/login" style={{ fontSize: 13, color: C.green, textDecoration: "none", fontWeight: 600 }}>
            Back to account →
          </Link>
        </div>
      </header>

      {/* Content */}
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 22px 72px" }}>
        <div style={{ fontSize: 11.5, color: C.green, fontWeight: 700, marginBottom: 10 }}>Legal</div>
        <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 36, fontWeight: 600, letterSpacing: "-0.01em", margin: 0, color: C.navy }}>{title}</h1>
        {lastUpdated && (
          <div style={{ fontSize: 13, color: C.muted, marginTop: 10 }}>
            Last updated: {lastUpdated}
          </div>
        )}

        <div className="legal-prose" style={{ marginTop: 36 }}>
          {children}
        </div>

        {/* Footer */}
        <div style={{ marginTop: 56, paddingTop: 20, borderTop: `1px solid ${C.line}`, display: "flex", gap: 20, flexWrap: "wrap", fontSize: 13.5, color: C.muted }}>
          <Link href="/privacy" style={{ color: C.green, textDecoration: "none", fontWeight: 600 }}>Privacy</Link>
          <Link href="/terms" style={{ color: C.green, textDecoration: "none", fontWeight: 600 }}>Terms of use</Link>
          <Link href="/login" style={{ color: C.green, textDecoration: "none", fontWeight: 600 }}>Sign in</Link>
          <span style={{ marginLeft: "auto" }}>© Homely Technologies Limited</span>
        </div>
      </main>

      <style>{`
        .legal-prose h2 {
          font-family: ${FONT_DISPLAY};
          font-size: 22px;
          font-weight: 600;
          color: ${C.navy};
          margin: 36px 0 10px;
          letter-spacing: -0.005em;
        }
        .legal-prose h2:first-child { margin-top: 0; }
        .legal-prose h3 {
          font-family: ${FONT_DISPLAY};
          font-size: 17px;
          font-weight: 600;
          color: ${C.navy};
          margin: 24px 0 6px;
        }
        .legal-prose p, .legal-prose li {
          font-size: 15px;
          line-height: 1.7;
          color: ${C.body};
          margin: 0 0 14px;
        }
        .legal-prose ul {
          padding-left: 22px;
          margin: 0 0 16px;
        }
        .legal-prose li { margin-bottom: 6px; }
        .legal-prose a {
          color: ${C.green};
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .legal-prose strong { color: ${C.navy}; font-weight: 600; }
        .legal-prose table {
          width: 100%;
          border-collapse: collapse;
          margin: 4px 0 18px;
          font-size: 14.5px;
        }
        .legal-prose th, .legal-prose td {
          text-align: left;
          padding: 9px 12px;
          border: 1px solid ${C.line};
          vertical-align: top;
          color: ${C.body};
          line-height: 1.5;
        }
        .legal-prose th {
          background: ${C.surface};
          color: ${C.navy};
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
