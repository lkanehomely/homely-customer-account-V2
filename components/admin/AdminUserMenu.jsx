"use client";

// The signed-in staff member in the back-office header, with sign-out. Reads the
// same session facade as the customer AccountShell, so it shows the real logged-in
// person once Supabase is on (in prototype mode it falls back to a neutral label).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { currentUser, signOut } from "@/lib/session";

export default function AdminUserMenu() {
  const router = useRouter();
  const [u, setU] = useState(null);

  useEffect(() => { currentUser().then(setU); }, []);

  const name = u?.fullName || "Staff";
  const initials = u?.initials || "··";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ fontSize: 13, color: "#F5F1E6" }}>{name}</span>
      <div style={{ width: 30, height: 30, borderRadius: 999, background: "rgba(255,255,255,0.16)", color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 600 }}>{initials}</div>
      <button
        type="button"
        onClick={async () => { await signOut(); router.replace("/login"); }}
        style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.18)", color: "#CFE0D5", fontSize: 12, padding: "5px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit" }}
      >
        Sign out
      </button>
    </div>
  );
}
