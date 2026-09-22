"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { P } from "@/lib/partnerTheme";
import { Card, Pill, H, Eyebrow, Muted, Button, fmtDate } from "@/components/partner/kit";
import { currentUser, signOut } from "@/lib/session";
import { getPartnerContext, PARTNER_TYPE_LABEL } from "@/lib/partners";

export default function PartnerAccount() {
  const router = useRouter();
  const [ctx, setCtx] = useState(null);
  const [user, setUser] = useState(null);
  useEffect(() => {
    getPartnerContext().then(setCtx);
    currentUser().then(setUser);
  }, []);
  if (!ctx) return <Muted>Loading…</Muted>;

  const { partner } = ctx;

  return (
    <div style={{ maxWidth: 720 }}>
      <Eyebrow>Account</Eyebrow>
      <H size={25} as="h1" style={{ margin: "6px 0 18px" }}>Partner account</H>

      <Card style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: P.navy, color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 19 }}>
            {(partner?.name || "P").split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </div>
          <div>
            <H size={19}>{partner?.name}</H>
            <div style={{ marginTop: 5 }}><Pill tone="green">{PARTNER_TYPE_LABEL[partner?.type] || "Partner"}</Pill></div>
          </div>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }} className="pt-acct">
        <Card>
          <Eyebrow>Primary contact</Eyebrow>
          <Field label="Name" value={partner?.contact} />
          <Field label="Email" value={partner?.email} />
          <Field label="Signed-in as" value={user?.email} last />
        </Card>
        <Card>
          <Eyebrow>Relationship</Eyebrow>
          <Field label="Relationship manager" value={partner?.relationshipManager} />
          <Field label="RM email" value={partner?.rmEmail} />
          <Field label="Partner since" value={fmtDate(partner?.since)} last />
        </Card>
      </div>

      <Card style={{ marginBottom: 18 }}>
        <Eyebrow>Security</Eyebrow>
        <Muted style={{ margin: "8px 0 14px" }}>
          Your login is managed with Homely. To change your password or add a team member to this portal, contact your relationship manager.
        </Muted>
        <Button variant="ghost" href={`mailto:${partner?.rmEmail || "partners@ownhomely.com"}`}>Contact {partner?.relationshipManager || "Homely"}</Button>
      </Card>

      <Button variant="danger" onClick={async () => { await signOut(); router.replace("/login"); }}>Sign out</Button>

      <style>{`@media (max-width: 720px){ .pt-acct { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function Field({ label, value, last }) {
  return (
    <div style={{ padding: "10px 0", borderBottom: last ? "none" : `1px solid ${P.lineSoft}` }}>
      <div style={{ fontSize: 11, color: P.muted }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: P.ink, marginTop: 3 }}>{value || "—"}</div>
    </div>
  );
}
