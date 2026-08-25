"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import { C, FONT, FONT_DISPLAY, RADIUS } from "@/lib/theme";
import { isSignedIn, getCurrentUser, signOut } from "@/lib/data/auth";
import { seedIfEmpty } from "@/lib/data/savedHomes";

const NAV = [
  { href: "/account", label: "Overview", icon: "grid" },
  { href: "/account/journey", label: "My journey", icon: "path" },
  { href: "/account/documents", label: "Documents", icon: "doc" },
  { href: "/account/homes", label: "Available homes", icon: "home" },
  { href: "/account/saved", label: "My homes", icon: "heart" },
  { href: "/account/calculator", label: "Affordability", icon: "calc" },
  { href: "/account/updates", label: "News & updates", icon: "news" },
];

function Icon({ name, active }) {
  const s = active ? C.green : C.muted;
  const common = { width: 18, height: 18, fill: "none", stroke: s, strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "grid":
      return (<svg {...common} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>);
    case "path":
      return (<svg {...common} viewBox="0 0 24 24"><path d="M6 20V10a4 4 0 0 1 4-4h4a4 4 0 0 0 4-4"/><circle cx="6" cy="20" r="1.6"/><circle cx="18" cy="4" r="1.6"/></svg>);
    case "doc":
      return (<svg {...common} viewBox="0 0 24 24"><path d="M14 3v5h5"/><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 13h6M9 17h6"/></svg>);
    case "home":
      return (<svg {...common} viewBox="0 0 24 24"><path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/></svg>);
    case "heart":
      return (<svg {...common} viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9.2-8.5C1.3 8.5 3 5.5 6 5.5c1.9 0 3.2 1.2 4 2.3.8-1.1 2.1-2.3 4-2.3 3 0 4.7 3 3.2 6C19 15.5 12 20 12 20z"/></svg>);
    case "calc":
      return (<svg {...common} viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h.01M15 11h.01M8 15h2M12 15h.01M15 15h.01"/></svg>);
    case "news":
      return (<svg {...common} viewBox="0 0 24 24"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 13h7"/></svg>);
    default:
      return null;
  }
}

export default function AccountShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!isSignedIn()) {
      router.replace("/login");
      return;
    }
    seedIfEmpty();
    setUser(getCurrentUser());
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", color: C.muted, fontFamily: FONT }}>
        Loading your account…
      </div>
    );
  }

  const isActive = (href) =>
    href === "/account" ? pathname === "/account" : pathname.startsWith(href);

  return (
    <div style={{ minHeight: "100vh", background: C.paper, fontFamily: FONT, color: C.body }}>
      {/* Top bar */}
      <header
        style={{
          height: 60,
          background: C.surface,
          borderBottom: `1px solid ${C.line}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <Link href="/account" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <Logo height={20} />
          <span style={{ fontSize: 12, color: C.muted, borderLeft: `1px solid ${C.line}`, paddingLeft: 10 }}>
            Your account
          </span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 13.5, color: C.ink, fontWeight: 500 }}>
            {user?.name}
          </span>
          <div
            aria-hidden
            style={{ width: 32, height: 32, borderRadius: 999, background: C.greenTint, color: C.green, display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13 }}
          >
            {user?.name?.[0] || "?"}
          </div>
          <button
            type="button"
            onClick={() => { signOut(); router.replace("/login"); }}
            style={{ background: "none", border: `1px solid ${C.line}`, borderRadius: RADIUS.pill, padding: "6px 12px", fontSize: 12.5, color: C.body, cursor: "pointer", fontFamily: FONT }}
          >
            Sign out
          </button>
        </div>
      </header>

      <div style={{ display: "flex", maxWidth: 1180, margin: "0 auto", alignItems: "flex-start" }}>
        {/* Sidebar (desktop) */}
        <nav className="hm-sidebar" aria-label="Account">
          {NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  padding: "10px 12px",
                  borderRadius: RADIUS.md,
                  textDecoration: "none",
                  background: active ? C.greenTint : "transparent",
                  color: active ? C.greenDark : C.body,
                  fontWeight: active ? 600 : 500,
                  fontSize: 14,
                }}
              >
                <Icon name={item.icon} active={active} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Main */}
        <main style={{ flex: 1, minWidth: 0, padding: "24px 20px 96px" }}>{children}</main>
      </div>

      {/* Bottom nav (mobile) */}
      <nav className="hm-bottomnav" aria-label="Account">
        {NAV.slice(0, 5).map((item) => {
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, textDecoration: "none", padding: "8px 0" }}>
              <Icon name={item.icon} active={active} />
              <span style={{ fontSize: 10, color: active ? C.green : C.muted, fontWeight: active ? 600 : 500 }}>
                {item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
      </nav>

      <style>{`
        .hm-sidebar {
          width: 224px;
          flex-shrink: 0;
          position: sticky;
          top: 60px;
          align-self: flex-start;
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 20px 12px;
        }
        .hm-bottomnav { display: none; }
        @media (max-width: 820px) {
          .hm-sidebar { display: none; }
          .hm-bottomnav {
            display: flex;
            position: fixed;
            bottom: 0; left: 0; right: 0;
            background: ${C.surface};
            border-top: 1px solid ${C.line};
            z-index: 30;
          }
        }
      `}</style>
    </div>
  );
}
