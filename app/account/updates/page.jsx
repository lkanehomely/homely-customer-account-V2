"use client";

import { useEffect, useState } from "react";
import { Card, Pill, H, Muted, Button } from "@/components/ui/kit";
import { C, FONT_DISPLAY } from "@/lib/theme";
import { getUpdates, BLOG_URL } from "@/lib/data/blog";

export default function UpdatesPage() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { getUpdates().then(setPosts); }, []);

  const fmt = (iso) => new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", animation: "hm-fade-up .4s ease both" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <div>
          <H size={24}>News & updates</H>
          <Muted size={14} style={{ marginTop: 4 }}>
            Rent-to-own explained, Irish housing trends, and tips on getting mortgage-ready.
          </Muted>
        </div>
        <Button href={BLOG_URL} variant="ghost" size="sm">All articles ↗</Button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {posts.map((p, i) => (
          <a key={i} href={p.href} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
            <Card style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <Pill tone="navy">{p.tag}</Pill>
                  <span style={{ fontSize: 11.5, color: C.muted }}>{fmt(p.date)}</span>
                </div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 600, color: C.navy, lineHeight: 1.3 }}>{p.title}</div>
                <Muted size={13} style={{ marginTop: 5 }}>{p.blurb}</Muted>
                <div style={{ marginTop: 8, fontSize: 12.5, color: C.green, fontWeight: 600 }}>Read article ↗</div>
              </div>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
}
