"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, RADIUS } from "@/lib/theme";
import { getCurrentUser, signOut } from "@/lib/data/auth";
import { MY_HOME } from "@/lib/data/journey";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  useEffect(() => { setUser(getCurrentUser()); }, []);
  if (!user) return null;

  const Field = ({ label, value }) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.lineSoft}` }}>
      <span style={{ fontSize: 13, color: C.muted }}>{label}</span>
      <span style={{ fontSize: 13.5, color: C.ink, fontWeight: 500 }}>{value}</span>
    </div>
  );

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Account</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4, marginBottom: 18 }}>Account</H>

      <Card style={{ marginBottom: 16 }}>
        <H size={17} style={{ marginBottom: 6 }}>Your details</H>
        <Field label="Name" value={user.fullName} />
        <Field label="Email" value={user.email} />
        <Field label="Home" value={MY_HOME.address} />
        <div style={{ marginTop: 14 }}>
          <Button variant="ghost" size="sm">Edit details</Button>
        </div>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <H size={17} style={{ marginBottom: 10 }}>Notifications</H>
        {["Payment reminders", "Journey updates", "New homes matching my saved searches", "News & updates"].map((t, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", cursor: "pointer" }}>
            <span style={{ fontSize: 13.5, color: C.ink }}>{t}</span>
            <input type="checkbox" defaultChecked={i < 3} style={{ width: 16, height: 16, accentColor: C.green }} />
          </label>
        ))}
      </Card>

      <Card style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>Sign out</div>
          <Muted size={12.5}>You'll need to sign in again to see your account.</Muted>
        </div>
        <Button variant="ghost" onClick={() => { signOut(); router.replace("/login"); }}>Sign out</Button>
      </Card>
    </div>
  );
}
