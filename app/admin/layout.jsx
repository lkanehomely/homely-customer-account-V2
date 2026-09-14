import Link from "next/link";
import { C, FONT } from "@/lib/theme";
import { DEMO_MODE } from "@/lib/demo";

// Internal staff area — deliberately plainer than the customer account so it
// reads as a back-office tool. Not behind the customer auth gate (in production
// this is gated to staff roles).
export const metadata = { title: "Homely Admin" };

export default function AdminLayout({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: "#F4F5F6", fontFamily: FONT, color: C.ink }}>
      <header style={{ height: 56, background: C.greenDeep, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", position: "sticky", top: 0, zIndex: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Link href="/admin" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <span style={{ fontWeight: 700, color: C.logoPink, fontSize: 17 }}>Homely</span>
            <span style={{ fontSize: 12.5, color: "#CFE0D5", borderLeft: "1px solid rgba(255,255,255,0.2)", paddingLeft: 10, letterSpacing: "0.04em" }}>ADMIN</span>
          </Link>
          <nav style={{ display: "flex", gap: 4 }}>
            <Link href="/admin" style={{ color: "#CFE0D5", textDecoration: "none", fontSize: 13, padding: "5px 10px", borderRadius: 7 }}>Customers</Link>
            <Link href="/admin/properties" style={{ color: "#CFE0D5", textDecoration: "none", fontSize: 13, padding: "5px 10px", borderRadius: 7 }}>Properties</Link>
          </nav>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {DEMO_MODE && <span style={{ fontSize: 11, color: "#CFE0D5", background: "rgba(255,255,255,0.12)", padding: "3px 9px", borderRadius: 999 }}>DEMO · staff view</span>}
          <span style={{ fontSize: 13, color: "#F5F1E6" }}>Aoife Byrne</span>
          <div style={{ width: 30, height: 30, borderRadius: 999, background: "rgba(255,255,255,0.16)", color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 600 }}>AB</div>
        </div>
      </header>
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "24px 22px 80px" }}>{children}</main>
    </div>
  );
}
