// ── BACKEND SEAM: NEWS / UPDATES ─────────────────────────────────────────────
// Feature 6. Mirrors the live Homely /blog. Today a static list; later, fetch
// the site's blog index (RSS/CMS/API) so the account's updates feed stays in
// sync. Each item links out to the article on the main site.

const SITE = "https://homely-website.vercel.app";

/** @type {{title:string, blurb:string, href:string, date:string, tag:string}[]} */
const POSTS = [
  {
    title:
      "Rents increase 4.4% in a single quarter, widening the gap between renting and owning",
    blurb:
      "Rents jumped 4.4% in a single quarter, making it even harder for renters to save while prices climb.",
    href: `${SITE}/blog`,
    date: "2026-08-12",
    tag: "Market",
  },
  {
    title: "Looking at Rent-to-Own in 2026",
    blurb:
      "Where rent-to-own is heading in Ireland in 2026, and why it matters for a generation priced out of buying.",
    href: `${SITE}/blog`,
    date: "2026-07-30",
    tag: "Rent-to-own",
  },
  {
    title: "More land zoned for housing: what it means for future homeowners",
    blurb:
      "What newly zoned land for housing could mean for supply, prices and future buyers.",
    href: `${SITE}/blog`,
    date: "2026-07-15",
    tag: "Policy",
  },
  {
    title: "Why you can't get a mortgage in Ireland",
    blurb:
      "The real reasons mortgage approval is so hard in Ireland, and how rent-to-own can help.",
    href: `${SITE}/blog`,
    date: "2026-06-28",
    tag: "Mortgage",
  },
  {
    title: "A Homely couple's journey to home ownership",
    blurb:
      "How one couple moved in as renters and are on their way to owning their home with Homely.",
    href: `${SITE}/blog`,
    date: "2026-06-10",
    tag: "Stories",
  },
];

export async function getUpdates() {
  return POSTS;
}

export const BLOG_URL = `${SITE}/blog`;
