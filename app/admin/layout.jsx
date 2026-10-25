import Link from "next/link";
import { C, FONT } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";
import AdminUserMenu from "@/components/admin/AdminUserMenu";

// Internal staff area, deliberately plainer than the customer account so it
// reads as a back-office tool. Not behind the customer auth gate (in production
// this is gated to staff roles).
export const metadata = { title: "Homely Admin" };

export default function AdminLayout({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: "#F4F5F6", fontFamily: FONT, color: C.ink }}>
      <header className="adm-header" style={{ minHeight: 56, background: C.greenDeep, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 22px", position: "sticky", top: 0, zIndex: 20 }}>
        <div className="adm-header-left" style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
          <Link href="/admin" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/homely-logo-white.png" alt="Homely" style={{ height: 22, width: "auto", display: "block" }} />
            <span style={{ fontSize: 12.5, color: "#CFE0D5", borderLeft: "1px solid rgba(255,255,255,0.2)", paddingLeft: 10, letterSpacing: "0.04em" }}>ADMIN</span>
          </Link>
          <nav style={{ display: "flex", gap: 4 }}>
            <Link href="/admin" style={{ color: "#CFE0D5", textDecoration: "none", fontSize: 13, padding: "5px 12px", borderRadius: 2 }}>Customers</Link>
            <Link href="/admin/properties" style={{ color: "#CFE0D5", textDecoration: "none", fontSize: 13, padding: "5px 12px", borderRadius: 2 }}>Properties</Link>
            <Link href="/admin/partners" style={{ color: "#CFE0D5", textDecoration: "none", fontSize: 13, padding: "5px 12px", borderRadius: 2 }}>Partners</Link>
            <Link href="/admin/logins" style={{ color: "#CFE0D5", textDecoration: "none", fontSize: 13, padding: "5px 12px", borderRadius: 2 }}>Logins</Link>
          </nav>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {DEMO_MODE && <span style={{ fontSize: 11, color: "#CFE0D5", background: "rgba(255,255,255,0.12)", padding: "3px 9px", borderRadius: 2 }}>DEMO · staff view</span>}
          <AdminUserMenu />
        </div>
      </header>
      <main className="adm-main" style={{ maxWidth: 1120, margin: "0 auto", padding: "24px 22px 80px" }}>{children}</main>
      <style>{`
        @media (max-width: 640px) {
          .adm-header { flex-wrap: wrap; height: auto; padding: 10px 16px; row-gap: 8px; }
          .adm-header-left { gap: 12px 14px; }
          .adm-main { padding: 18px 16px 96px; }
        }
      `}</style>
    </div>
  );
}
