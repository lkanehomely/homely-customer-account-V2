"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import { C, FONT, RADIUS } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";
import { SUPABASE_ENABLED } from "@/lib/supabase/env";
import { currentUser, signOut } from "@/lib/session";
import { seedIfEmpty } from "@/lib/data/savedHomes";
import { getUnread } from "@/lib/data/messages";
import { STAGES, getStage, setStage, capabilities, stageMeta } from "@/lib/data/lifecycle";

// `mobile` items appear in the bottom bar; the rest live in the "More" sheet.
const NAV = [
  { href: "/account", label: "Overview", short: "Overview", icon: "grid", mobile: true },
  { href: "/account/journey", label: "My journey", short: "Journey", icon: "path", mobile: true },
  { href: "/account/documents", label: "Documents", short: "Docs", icon: "doc", mobile: true },
  { href: "/account/homes", label: "Available homes", short: "Homes", icon: "home", mobile: true },
  { href: "/account/saved", label: "My Saved Homes", short: "Saved", icon: "heart" },
  { href: "/account/calculator", label: "Affordability", short: "Afford", icon: "calc" },
  { href: "/account/payments", label: "Payments", short: "Payments", icon: "card" },
  { href: "/account/messages", label: "Messages", short: "Messages", icon: "chat", unread: true },
  { href: "/account/updates", label: "News & updates", short: "Updates", icon: "news" },
  { href: "/account/account", label: "Account", short: "Account", icon: "user" },
];

// Payments (and, on their pages, the full ownership journey) unlock at move-in.
function isLocked(href, caps) {
  return href === "/account/payments" && !caps.payments;
}

function Icon({ name, color, size = 18 }) {
  const common = { width: size, height: size, fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "grid": return (<svg {...common} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>);
    case "path": return (<svg {...common} viewBox="0 0 24 24"><path d="M6 20V10a4 4 0 0 1 4-4h4a4 4 0 0 0 4-4"/><circle cx="6" cy="20" r="1.6"/><circle cx="18" cy="4" r="1.6"/></svg>);
    case "doc": return (<svg {...common} viewBox="0 0 24 24"><path d="M14 3v5h5"/><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 13h6M9 17h6"/></svg>);
    case "home": return (<svg {...common} viewBox="0 0 24 24"><path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/></svg>);
    case "heart": return (<svg {...common} viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9.2-8.5C1.3 8.5 3 5.5 6 5.5c1.9 0 3.2 1.2 4 2.3.8-1.1 2.1-2.3 4-2.3 3 0 4.7 3 3.2 6C19 15.5 12 20 12 20z"/></svg>);
    case "calc": return (<svg {...common} viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h.01M15 11h.01M8 15h2M12 15h.01M15 15h.01"/></svg>);
    case "card": return (<svg {...common} viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>);
    case "chat": return (<svg {...common} viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.3 7.3L4 21l1.7-5.7A8 8 0 1 1 21 12z"/></svg>);
    case "news": return (<svg {...common} viewBox="0 0 24 24"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7"/></svg>);
    case "user": return (<svg {...common} viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>);
    case "more": return (<svg {...common} viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>);
    case "lock": return (<svg {...common} viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>);
    case "bell": return (<svg {...common} viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>);
    default: return null;
  }
}

export default function AccountShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [unread, setUnread] = useState(0);
  const [moreOpen, setMoreOpen] = useState(false);
  const [stage, setStageValue] = useState("moved-in");

  useEffect(() => {
    let active = true;
    (async () => {
      const u = await currentUser();
      if (!active) return;
      if (!u) { router.replace("/login"); return; }
      if (!SUPABASE_ENABLED) seedIfEmpty(); // demo history only in prototype mode
      setUser(u);
      setUnread(getUnread());
      setStageValue(getStage());
      setReady(true);
    })();
    return () => { active = false; };
  }, [router]);

  // The layout persists across client-side nav, so refresh the route-derived bits
  // (unread, stage) whenever the route changes, and close the mobile sheet. The
  // signed-in user is set once on mount above.
  useEffect(() => {
    setUnread(getUnread());
    setStageValue(getStage());
    setMoreOpen(false);
  }, [pathname]);

  const caps = capabilities(stage);
  const changeStage = (id) => { setStage(id); window.location.reload(); };

  if (!ready) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", color: C.muted, fontFamily: FONT, background: C.paper }}>Loading your account…</div>;
  }

  const isActive = (href) => (href === "/account" ? pathname === "/account" : pathname.startsWith(href));

  return (
    <div className="hm-root" style={{ background: C.greenDeep, fontFamily: FONT, color: C.body, display: "flex" }}>
      {/* Sidebar */}
      <aside className="hm-sidebar">
        <div style={{ padding: "22px 22px 18px" }}>
          <Link href="/account" style={{ textDecoration: "none", display: "inline-flex" }}>
            <Logo height={26} color={C.logoPink} />
          </Link>
        </div>
        <nav style={{ padding: "0 12px", display: "flex", flexDirection: "column", gap: 2 }} aria-label="Account">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const locked = isLocked(item.href, caps);
            const col = active ? "#fff" : C.sage;
            return (
              <Link key={item.href} href={item.href}
                style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: RADIUS.md, textDecoration: "none",
                  background: active ? "rgba(255,255,255,0.10)" : "transparent", color: col, fontWeight: active ? 600 : 500, fontSize: 13.8, opacity: locked ? 0.6 : 1 }}>
                <Icon name={item.icon} color={active ? C.coral : C.sage} />
                <span style={{ flex: 1 }}>{item.label}</span>
                {locked ? (
                  <Icon name="lock" color={C.sage} size={14} />
                ) : item.unread && unread > 0 ? (
                  <span style={{ background: C.coral, color: "#5b2a2f", borderRadius: 999, fontSize: 10.5, fontWeight: 700, padding: "1px 7px" }}>{unread}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main column — green ground with a rounded content panel nested inside */}
      <div className="hm-main" style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", background: C.greenDeep }}>
        {/* Top bar (sits on the green) */}
        <header style={{ height: 58, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 12, padding: "0 22px 0 26px" }}>
          <button aria-label="Notifications" style={iconBtn}><Icon name="bell" color="#CFE0D5" size={17} /></button>
          <Link href="/account/messages" aria-label="Messages" style={{ ...iconBtn, position: "relative", textDecoration: "none" }}>
            <Icon name="chat" color="#CFE0D5" size={17} />
            {unread > 0 && <span style={{ position: "absolute", top: 5, right: 5, width: 7, height: 7, borderRadius: 999, background: C.coral }} />}
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 6 }}>
            <div aria-hidden style={{ width: 34, height: 34, borderRadius: 999, background: "rgba(255,255,255,0.16)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 13 }}>{user?.initials}</div>
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: "#F5F1E6" }}>{user?.fullName}</div>
              <button type="button" onClick={async () => { await signOut(); router.replace("/login"); }} style={{ background: "none", border: "none", padding: 0, color: C.sage, fontSize: 12, cursor: "pointer", fontFamily: FONT }}>Sign out</button>
            </div>
          </div>
        </header>

        {/* DEMO stage switcher — stands in for the admin setting the customer's
            stage. Gated behind DEMO_MODE; the real stage comes from the record. */}
        {DEMO_MODE && (
          <div className="hm-stagebar">
            <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", color: C.logoPink, textTransform: "uppercase", flexShrink: 0 }}>Demo · stage</span>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {STAGES.map((s) => {
                const on = s.id === stage;
                return (
                  <button key={s.id} type="button" onClick={() => changeStage(s.id)}
                    style={{ border: `1px solid ${on ? C.logoPink : "rgba(255,255,255,0.22)"}`, background: on ? C.logoPink : "transparent",
                      color: on ? "#5b2a2f" : "#CFE0D5", borderRadius: 999, padding: "3px 10px", fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: FONT }}>
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* The content panel — curves in at the top-left, own scroll */}
        <main className="hm-panel">{children}</main>
      </div>

      {/* Mobile "More" sheet — every section reachable on a phone */}
      {moreOpen && (
        <div className="hm-more-sheet" onClick={() => setMoreOpen(false)}>
          <div className="hm-more-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ width: 36, height: 4, borderRadius: 999, background: C.line, margin: "0 auto 14px" }} />
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link key={item.href} href={item.href} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 8px", textDecoration: "none", color: active ? C.green : C.ink, fontWeight: active ? 600 : 500, fontSize: 15, borderRadius: RADIUS.md, background: active ? C.greenTint : "transparent" }}>
                  <Icon name={item.icon} color={active ? C.green : C.muted} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.unread && unread > 0 ? <span style={{ background: C.coral, color: "#5b2a2f", borderRadius: 999, fontSize: 11, fontWeight: 700, padding: "1px 8px" }}>{unread}</span> : null}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="hm-bottomnav" aria-label="Account">
        {NAV.filter((i) => i.mobile).map((item) => {
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, textDecoration: "none", padding: "8px 0" }}>
              <Icon name={item.icon} color={active ? C.green : C.muted} />
              <span style={{ fontSize: 10, color: active ? C.green : C.muted, fontWeight: active ? 600 : 500 }}>{item.short}</span>
            </Link>
          );
        })}
        <button type="button" onClick={() => setMoreOpen(true)} aria-label="More sections"
          style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "8px 0", background: "none", border: "none", cursor: "pointer", position: "relative" }}>
          <Icon name="more" color={moreOpen ? C.green : C.muted} />
          <span style={{ fontSize: 10, color: moreOpen ? C.green : C.muted, fontWeight: 500 }}>More</span>
          {unread > 0 && <span style={{ position: "absolute", top: 6, right: "34%", width: 7, height: 7, borderRadius: 999, background: C.coral }} />}
        </button>
      </nav>

      <style>{`
        .hm-root { height: 100vh; overflow: hidden; }
        .hm-sidebar {
          width: 234px; flex-shrink: 0; background: ${C.greenDeep};
          height: 100vh; display: flex; flex-direction: column; overflow-y: auto;
        }
        .hm-main { height: 100vh; }
        .hm-stagebar {
          flex-shrink: 0; display: flex; align-items: center; gap: 12;
          padding: 0 26px 10px; flex-wrap: wrap;
        }
        .hm-panel {
          flex: 1; min-height: 0; overflow-y: auto;
          background: ${C.paper};
          border-top-left-radius: 30px;
          padding: 28px 30px 60px;
          box-shadow: -6px -6px 24px rgba(0,0,0,0.06);
        }
        .hm-bottomnav { display: none; }
        .hm-more-sheet { display: none; }
        .hm-more-panel {
          background: ${C.surface}; width: 100%;
          border-top-left-radius: 22px; border-top-right-radius: 22px;
          padding: 14px 16px calc(80px + env(safe-area-inset-bottom, 0px));
          box-shadow: 0 -8px 30px rgba(22,58,43,0.2);
        }
        @media (max-width: 860px) {
          .hm-root { height: auto; min-height: 100vh; overflow: visible; }
          .hm-sidebar { display: none; }
          .hm-main { height: auto; min-height: 100vh; }
          .hm-more-sheet {
            display: flex; position: fixed; inset: 0; z-index: 40;
            background: rgba(22,58,43,0.42); align-items: flex-end;
            animation: hm-fade-up .2s ease both;
          }
          .hm-panel {
            border-top-left-radius: 22px; border-top-right-radius: 22px;
            padding: 22px 18px 110px; overflow-y: visible;
          }
          .hm-bottomnav {
            display: flex; position: fixed; bottom: 0; left: 0; right: 0;
            background: ${C.surface}; border-top: 1px solid ${C.line}; z-index: 30;
          }
        }
      `}</style>
    </div>
  );
}

const iconBtn = { width: 34, height: 34, borderRadius: 999, border: `1px solid rgba(255,255,255,0.16)`, background: "rgba(255,255,255,0.10)", display: "grid", placeItems: "center", cursor: "pointer" };
