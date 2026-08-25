# Homely — customer account

The logged-in area behind the **Log in** button on [homely-website](https://homely-website.vercel.app).
A standalone, **backend-ready front-end** designed to merge into the Homely website
repo as an `/account` route group. All data is mock/sample data — there is **no real
auth, storage, or database yet**. Each data module marks its `── BACKEND SEAM ──`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3100
```

Any email/password signs you in (demo stub). Sign-in state is kept in `localStorage`.

## The six features

| Feature | Route | Notes |
| ------- | ----- | ----- |
| Account + document portal | `/login`, `/account/documents` | Conditional Irish-mortgage checklist, per-item status, simulated upload, consent + submit |
| Available homes | `/account/homes` | Mirrors the live site's listings; county/bed/status filters; save + book a viewing |
| Homeownership journey | `/account/journey` | Stage timeline + the `RingHouse` progress piece (fills with rent-to-own payments) |
| Affordability calculator | `/account/calculator` | Reuses the site's rent-to-own value model; "save my plan" to profile |
| My homes (viewed/saved) | `/account/saved` | Saved homes, recently viewed, booked viewings |
| News & updates | `/account/updates` | Feed mirroring the site blog; links out to articles |

## Structure

```
app/
  layout.jsx            Poppins, brand metadata
  page.jsx              → redirects to /account
  login/page.jsx        sign in / create account (STUB auth)
  account/
    layout.jsx          wraps AccountShell (nav + auth gate)
    page.jsx            Overview dashboard
    journey/ documents/ homes/ saved/ calculator/ updates/
components/
  AccountShell.jsx      sidebar + mobile bottom-nav + top bar
  RingHouse.jsx         signature progress piece
  HomeCard.jsx          shared home card (save / view / book)
  brand/Logo.jsx
  ui/kit.jsx            Card, Button, Pill, headings
lib/
  theme.js              brand tokens (sampled from the live site)
  data/                 BACKEND SEAMS — swap each for real APIs on merge
    auth.js homes.js documents.js journey.js savedHomes.js blog.js
```

## Merging into the Homely site (later)

1. Move `app/account/*` and `app/login` into the Homely repo's `app/`.
2. Point the site's **Log in** button at `/login`.
3. Replace `lib/theme.js` with the Homely repo's own tokens (names map 1:1).
4. Replace each `lib/data/*` seam with the real source: auth, file storage,
   the homes CMS/DB, the customer journey record, and the blog index.
