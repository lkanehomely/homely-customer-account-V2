"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HomeCard from "@/components/HomeCard";
import { H, Muted, Button, Card, Pill, Eyebrow } from "@/components/ui/kit";
import { C, FONT_DISPLAY } from "@/lib/theme";
import { getHomes } from "@/lib/homes";
import { getSavedIds, getViewed } from "@/lib/savedHomes";
import { getApplications, APPLICATION_STATUS_LABEL } from "@/lib/applications";

export default function SavedPage() {
  const [homes, setHomes] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [viewed, setViewed] = useState({});
  const [apps, setApps] = useState([]);
  const [tick, setTick] = useState(0);

  useEffect(() => { getHomes().then(setHomes); }, []);
  useEffect(() => {
    getSavedIds().then(setSavedIds);
    getViewed().then(setViewed);
    getApplications().then(setApps);
  }, [tick]);

  const appMap = Object.fromEntries(apps.map((a) => [a.homeId, a]));
  const viewedIds = Object.keys(viewed).sort(
    (a, b) => new Date(viewed[b]?.lastViewed || 0) - new Date(viewed[a]?.lastViewed || 0)
  );

  const saved = homes.filter((h) => savedIds.includes(h.id));
  const viewings = homes.filter((h) => viewed[h.id]?.viewingBooked);
  const applied = homes.filter((h) => appMap[h.id]);
  const recent = homes.filter((h) => viewedIds.includes(h.id) && !savedIds.includes(h.id));

  const refresh = () => setTick((t) => t + 1);

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short" });

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <Eyebrow>Your homes</Eyebrow>
      <H size={30} as="h1" style={{ marginTop: 4 }}>My Saved Homes</H>
      <Muted size={14} style={{ marginTop: 6, marginBottom: 20 }}>
        The homes you've saved, viewed, booked to see, and applied for.
      </Muted>

      {/* Applications */}
      {applied.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <SubHead>Your applications</SubHead>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {applied.map((h) => (
              <Card key={h.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, color: C.navy }}>{h.name}</div>
                  <Muted size={12.5}>{h.town} · applied {fmt(appMap[h.id].at)}</Muted>
                </div>
                <Pill tone="coral">{APPLICATION_STATUS_LABEL[appMap[h.id].status] || "Under review"}</Pill>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Booked viewings */}
      {viewings.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <SubHead>Booked viewings</SubHead>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {viewings.map((h) => (
              <Card key={h.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, color: C.navy }}>{h.name}</div>
                  <Muted size={12.5}>{h.town}</Muted>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12.5, color: C.green, fontWeight: 600 }}>Viewing · {fmt(viewed[h.id].viewingBooked)}</div>
                  <Muted size={11.5}>We'll send a reminder</Muted>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Saved */}
      <div style={{ marginBottom: 24 }}>
        <SubHead>Saved homes ({saved.length})</SubHead>
        {saved.length ? (
          <Grid>{saved.map((h) => <HomeCard key={h.id} home={h} onChange={refresh} />)}</Grid>
        ) : (
          <Empty>
            You haven't saved any homes yet.
            <div style={{ marginTop: 12 }}><Button href="/account/homes" variant="primary" size="sm">Browse homes</Button></div>
          </Empty>
        )}
      </div>

      {/* Recently viewed */}
      {recent.length > 0 && (
        <div>
          <SubHead>Recently viewed</SubHead>
          <Grid>{recent.map((h) => <HomeCard key={h.id} home={h} onChange={refresh} />)}</Grid>
        </div>
      )}
    </div>
  );
}

function SubHead({ children }) {
  return <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.muted, marginBottom: 12 }}>{children}</div>;
}
function Grid({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>{children}</div>;
}
function Empty({ children }) {
  return <Card style={{ textAlign: "center", color: C.muted, fontSize: 13.5, padding: 28 }}>{children}</Card>;
}
