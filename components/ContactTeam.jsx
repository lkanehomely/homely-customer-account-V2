"use client";

import { Card, Button, H, Muted, Eyebrow } from "@/components/ui/kit";
import { C, RADIUS } from "@/lib/theme";

// Reusable "Contact the team" card. Email + book-a-call CTAs. Replaces the
// old in-app Messages thread (which was hard to staff) with a single clear
// path to the team.
const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@ownhomely.com";
const BOOKING_URL =
  process.env.NEXT_PUBLIC_SUPPORT_BOOKING_URL ||
  "https://mrolivinglimited.pipedrive.com/scheduler/kGAL6ZCz/homely-discovery-call";

export default function ContactTeam({ variant = "card", style }) {
  if (variant === "compact") {
    return (
      <Card style={{ ...style }}>
        <H size={17} style={{ marginBottom: 4 }}>Need a hand?</H>
        <Muted size={13} style={{ marginBottom: 14 }}>
          The Homely team is here if you have any questions.
        </Muted>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button href={`mailto:${CONTACT_EMAIL}`} variant="primary" size="sm">
            Email the team
          </Button>
          <Button href={BOOKING_URL} variant="ghost" size="sm">
            Book a call
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card style={{ ...style }}>
      <Eyebrow>Contact</Eyebrow>
      <H size={18} style={{ marginTop: 4, marginBottom: 4 }}>
        Talk to the Homely team
      </H>
      <Muted size={13} style={{ marginBottom: 14, lineHeight: 1.55 }}>
        We&apos;re on hand to help with your application, your home, or anything
        in between. Drop us an email or grab a slot in our diary.
      </Muted>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Button href={`mailto:${CONTACT_EMAIL}`} variant="primary" size="sm">
          Email {CONTACT_EMAIL}
        </Button>
        <Button href={BOOKING_URL} variant="ghost" size="sm">
          Book a call
        </Button>
      </div>
    </Card>
  );
}
