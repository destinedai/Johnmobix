# JOHNMOBIX TML — Deployment Guide

> Current state (checked 2027-01-01): the full marketplace (database, accounts,
> admin dashboard, orders, receipts) runs as a hosted full-stack app. This
> repository holds the animated README, logo/banner and architecture/deployment
> docs. GitHub Pages is **not enabled** for this repo
> (`https://destinedai.github.io/Johnmobix/` returns 404).

## Why GitHub Pages cannot run the full store

GitHub Pages serves **static files only** (HTML/CSS/JS/images). It has:

- ❌ No server/backend runtime (no Node.js API routes)
- ❌ No database (products, orders, customers, stock cannot persist)
- ❌ No secure admin login, sessions, or server-side checks
- ❌ No secret storage (API keys in static files are public to everyone)
- ❌ No payment-webhook handling

So the full JOHNMOBIX TML marketplace — catalogue database, cart/checkout
orders, customer accounts, owner admin dashboard, receipt/QR generation —
**cannot be deployed on GitHub Pages**. Putting it there would mean a fake
storefront with no real orders or admin security.

## Recommended production setup

| Piece | Service | Why |
|---|---|---|
| Frontend + API | **Vercel** (Next.js) | Deploys straight from this GitHub repo, HTTPS automatic, custom domain easy |
| Database | **Supabase Postgres** (or Neon/Railway Postgres) | Persistent products/orders/customers, backups |
| Image storage | Supabase Storage / Cloudinary | Product photos uploaded from admin |
| Auth | App auth + owner-only admin role | Admin never exposed publicly |
| Payments (later) | Paystack / Flutterwave / Xpress | Only claim payment success after provider webhook confirms |

### Steps (when ready)

1. Rebuild/export the app as a Next.js + TypeScript project in this repo
   (the hosted Space source cannot be exported as files — this is a rebuild
   step, planned, not done yet).
2. Create a Supabase project → copy the Postgres connection string.
3. Create a Vercel project → import `destinedai/Johnmobix` from GitHub.
4. Add environment variables in Vercel (see below) — never commit them.
5. Deploy → Vercel gives a `*.vercel.app` URL → test fully (search, cart,
   checkout, admin, receipts, mobile).
6. Buy the domain → connect it (DNS steps below).
7. Load real inventory/prices/photos and bank details in admin, remove
   SAMPLE labels, then announce.

## Environment variables (names only — no secret values in Git)

Set these in the hosting dashboard (Vercel → Settings → Environment
Variables) and in a local `.env.local` that is git-ignored:

```bash
DATABASE_URL=            # Postgres connection string (Supabase/Neon)
DIRECT_URL=              # direct (non-pooled) DB URL for migrations
NEXT_PUBLIC_SITE_URL=    # https://your-domain.example
AUTH_SECRET=             # long random string for sessions
ADMIN_EMAIL=             # owner admin email
WHATSAPP_NUMBER=2348168271590
SUPABASE_URL=            # if using Supabase storage
SUPABASE_SERVICE_ROLE_KEY=  # server-only, never expose to browser
PAYSTACK_SECRET_KEY=     # later, when gateway is added (server-only)
PAYSTACK_PUBLIC_KEY=     # later
```

Rules: secrets never go in this repo, README, screenshots or chat. Rotate any
key that leaks. `.env*` must stay in `.gitignore` (except `.env.example`
with blank values).

## Custom domain + DNS (later, when domain is bought)

1. Buy domain (e.g. `johnmobix.ng` / `.com.ng` / `.com`) from a registrar.
2. In Vercel → Project → Settings → Domains → add the domain.
3. At the registrar's DNS panel, add exactly what Vercel shows, typically:
   - Apex (`johnmobix.example`): `A` record → `76.76.21.21`
   - `www`: `CNAME` → `cname.vercel-dns.com`
   (Use the values Vercel displays for your project — they are the source of truth.)
4. Wait for DNS propagation (minutes to a few hours), Vercel auto-issues HTTPS.
5. Set `NEXT_PUBLIC_SITE_URL` to the final `https://` domain and redeploy.
6. Redirect `www` ↔ apex so only one canonical address serves the store.

## GitHub Pages static landing option (optional, interim)

If a public link is needed before the full deployment, GitHub Pages can host
a **static landing page only**: animated logo, categories, WhatsApp button
(+234 816 827 1590), office (Eke Awka, Amawbia), hours (Mon–Sat 6am–6pm),
and a "full store coming soon" note. No cart, accounts, admin or payments.

To enable: repo **Settings → Pages → Build and deployment → Deploy from a
branch → `main` / root**, with an `index.html` landing file in the repo.
It would live at `https://destinedai.github.io/Johnmobix/`, and a custom
domain can point there later via a `CNAME` file + DNS — but the full store
still needs Vercel + Postgres above.

## Pre-launch checklist

- [ ] Real gadget list, prices, photos loaded; SAMPLE labels removed
- [ ] Bank account details entered in admin (not in code)
- [ ] Delivery fees confirmed (Awka ₦2,000 / Anambra ₦3,500 / nationwide ₦5,000 / pickup free)
- [ ] Admin login tested as owner; customer cannot reach admin
- [ ] Test order end-to-end + receipt/QR + WhatsApp enquiry
- [ ] Domain + HTTPS live; old links redirect
- [ ] Backups on (Supabase), secrets only in hosting dashboard
