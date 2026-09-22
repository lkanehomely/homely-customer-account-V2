"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import { P, PFONT, PRADIUS } from "@/lib/partnerTheme";
import { currentUser, signOut } from "@/lib/session";
import { getPartnerContext } from "@/lib/partners";

// ── Partner portal shell ─────────────────────────────────────────────────────
// A corporate navy SaaS chrome — fixed dark sidebar, light content canvas —
// deliberately distinct from the customer account's forest/cream shell. Staff
// may also reach the portal (preview), so we don't hard-require a partner role
// here; the middleware already gates access.

const NAV = [
  { href: "/partner", label: "Overview", short: "Home", icon: "grid", exact: true },
  { href: "/partner/portfolio", label: "Portfolio", short: "Portfolio", icon: "building" },
  { href: "/partner/payments", label: "Payments & drawdowns", short: "Payments", icon: "card" },
  { href: "/partner/documents", label: "Reports & documents", short: "Reports", icon: "doc" },
  { href: "/partner/account", label: "Account", short: "Account", icon: "user" },
];

function Icon({ name, color, size = 18 }) {
  const common = { width: size, height: size, fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "grid": return (<svg {...common} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>);
    case "building": return (<svg {...common} viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M5 21V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v16"/><path d="M14 9h4a1 1 0 0 1 1 1v11"/><path d="M8 8h2M8 12h2M8 16h2"/></svg>);
    case "card": return (<svg {...common} viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>);
    case "doc": return (<svg {...common} viewBox="0 0 24 24"><path d="M14 3v5h5"/><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 13h6M9 17h6"/></svg>);
    case "user": return (<svg {...common} viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>);
    case "more": return (<svg {...common} viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>);
    case "bell": return (<svg {...common} viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>);
    default: return null;
  }
}

export default function PartnerShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [partner, setPartner] = useState(null);
  const [source, setSource] = useState("sample");
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const u = await currentUser();
      if (!active) return;
      if (!u) { router.replace("/login"); return; }
      setUser(u);
      const ctx = await getPartnerContext();
      if (!active) return;
      setPartner(ctx.partner);
      setSource(ctx.source);
      setReady(true);
    })();
    return () => { active = false; };
  }, [router]);

  useEffect(() => { setMoreOpen(false); }, [pathname]);

  if (!ready) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", color: P.muted, fontFamily: PFONT, background: P.paper }}>Loading your portfolio…</div>;
  }

  const isActive = (item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href));
  const initials = (partner?.name || user?.fullName || "P").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="pt-root" style={{ background: P.navyDeep, fontFamily: PFONT, color: P.body, display: "flex" }}>
      {/* Sidebar */}
      <aside className="pt-sidebar">
        <div style={{ padding: "22px 22px 10px" }}>
          <Link href="/partner" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 9 }}>
            <Logo height={22} color="#fff" />
          </Link>
          <div style={{ marginTop: 12, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: P.greenBright }}>Partner Portal</div>
        </div>

        {/* Partner identity card */}
        <div style={{ margin: "6px 14px 14px", padding: "12px 13px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: PRADIUS.md }}>
          <div style={{ fontSize: 13.5, fontWeight: 650, color: "#fff", lineHeight: 1.25 }}>{partner?.name}</div>
          <div style={{ fontSize: 11.5, color: P.faint, marginTop: 2 }}>{partner?.contact}</div>
        </div>

        <nav style={{ padding: "0 12px", display: "flex", flexDirection: "column", gap: 2 }} aria-label="Partner">
          {NAV.map((item) => {
            const active = isActive(item);
            return (
              <Link key={item.href} href={item.href}
                style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: PRADIUS.md, textDecoration: "none",
                  background: active ? "rgba(255,255,255,0.10)" : "transparent", color: active ? "#fff" : "#B9C5D6", fontWeight: active ? 600 : 500, fontSize: 13.8 }}>
                <Icon name={item.icon} color={active ? P.greenBright : "#7E90A8"} />
                <span style={{ flex: 1 }}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", padding: 16 }}>
          <div style={{ fontSize: 11, color: P.faint, lineHeight: 1.5 }}>
            Homely programme · Móro build partner network
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="pt-main" style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", background: P.navyDeep }}>
        <header style={{ height: 58, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 12, padding: "0 22px 0 26px" }}>
          {source === "sample" && (
            <span style={{ fontSize: 11, color: "#CBD6E4", background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.14)", padding: "3px 10px", borderRadius: 999 }}>
              Sample portfolio
            </span>
          )}
          <button aria-label="Notifications" style={iconBtn}><Icon name="bell" color="#CBD6E4" size={17} /></button>
          <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 6 }}>
            <div aria-hidden style={{ width: 34, height: 34, borderRadius: 10, background: P.greenBright, color: P.navyDeep, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13 }}>{initials}</div>
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: "#fff" }}>{user?.fullName}</div>
              <button type="button" onClick={async () => { await signOut(); router.replace("/login"); }} style={{ background: "none", border: "none", padding: 0, color: "#8FA0B8", fontSize: 12, cursor: "pointer", fontFamily: PFONT }}>Sign out</button>
            </div>
          </div>
        </header>

        <main className="pt-panel">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="pt-bottomnav" aria-label="Partner">
        {NAV.map((item) => {
          const active = isActive(item);
          return (
            <Link key={item.href} href={item.href} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, textDecoration: "none", padding: "8px 0" }}>
              <Icon name={item.icon} color={active ? P.green : P.muted} />
              <span style={{ fontSize: 10, color: active ? P.green : P.muted, fontWeight: active ? 600 : 500 }}>{item.short}</span>
            </Link>
          );
        })}
      </nav>

      <style>{`
        .pt-root { height: 100vh; overflow: hidden; }
        .pt-sidebar { width: 246px; flex-shrink: 0; background: ${P.navyDeep}; height: 100vh; display: flex; flex-direction: column; overflow-y: auto; border-right: 1px solid rgba(255,255,255,0.06); }
        .pt-main { height: 100vh; }
        .pt-panel { flex: 1; min-height: 0; overflow-y: auto; background: ${P.paper}; border-top-left-radius: 26px; padding: 28px 34px 60px; box-shadow: -6px -6px 24px rgba(0,0,0,0.10); }
        .pt-bottomnav { display: none; }
        @media (max-width: 900px) {
          .pt-root { height: auto; min-height: 100vh; overflow: visible; }
          .pt-sidebar { display: none; }
          .pt-main { height: auto; min-height: 100vh; }
          .pt-panel { border-top-left-radius: 22px; border-top-right-radius: 22px; padding: 22px 18px 100px; overflow-y: visible; }
          .pt-bottomnav { display: flex; position: fixed; bottom: 0; left: 0; right: 0; background: ${P.surface}; border-top: 1px solid ${P.line}; z-index: 30; }
        }
      `}</style>
    </div>
  );
}

const iconBtn = { width: 34, height: 34, borderRadius: 10, border: `1px solid rgba(255,255,255,0.14)`, background: "rgba(255,255,255,0.08)", display: "grid", placeItems: "center", cursor: "pointer" };
