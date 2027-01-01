# JOHNMOBIX TML — Production App (portable source)

Next.js (TypeScript, App Router) + Postgres. Runs anywhere Node 20 runs:
Vercel, a small VPS, Railway/Render/Fly, etc. Database is plain Postgres via
`DATABASE_URL` — Supabase, Neon, or self-hosted all work. No vendor lock-in
in the code (no Supabase client SDK; SQL migrations included).

**Store facts baked in:** Eke Awka, Amawbia, Anambra · Mon–Sat 6am–6pm, Sunday
closed · WhatsApp +234 816 827 1590 · Delivery: pickup free, Awka ₦2,000,
Anambra ₦3,500, nationwide ₦5,000 · No cash refund after payment.
Categories: iPhone, Samsung, Pixel, Tecno, Infinix, Xiaomi, tablets, laptops,
smartwatches, earbuds, accessories. Conditions: Brand New vs UK Grade A/B/C.

**Honesty rules enforced in code/UI:** catalogue ships as clearly labelled
SAMPLE listings with market-guide prices; no fake reviews, ratings, discounts
or stock counts; availability confirmed on WhatsApp before payment; an order
is **never** marked paid from a browser claim — only admin bank verification
or a signature-verified gateway webhook can do that. Without a database the
site still renders the sample catalogue and checkout hands off to WhatsApp
instead of faking a saved order.

## Quick start (local)
```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL + AUTH_SECRET (32+ chars)
npm run db:migrate           # applies migrations/001_init.sql
npm run db:seed              # categories + SAMPLE products
npm run dev                  # http://localhost:3000
```
No database yet? `npm run dev` still works for browsing/cart/wishlist;
account, saved orders, admin and tracking return an honest 503.

## Features
- Products/categories API + pages, product detail, search-ready API (`?q=`, `?category=`)
- Cart + wishlist (localStorage for guests; wishlist syncs to DB when signed in)
- Auth: scrypt-hashed passwords, HS256 JWT session in httpOnly cookie
- Admin: server-side role check on every admin API (product create, order
  status/payment verification, image upload with size/MIME/magic-byte checks)
- Checkout: server-side price resolution, delivery fees, bank-transfer
  `pending_verification`, WhatsApp handoff, order codes + phone-gated tracking
- Payment gateway: configurable webhook stub with HMAC signature check
  (placeholder — confirm provider scheme + re-verify via provider API at go-live)
- Security: headers/CSP, input validation (zod), rate limiting, audit log

## Layout
`app/` pages + API routes · `components/` cart/wishlist store, product card ·
`lib/` db, auth, validation, rate limit, catalogue · `migrations/` SQL ·
`scripts/` migrate/seed · `docs/` COSTS, SECURITY, BACKUP, QA, DEPLOYMENT

## Outstanding before go-live (owner credentials/decisions)
1. Postgres `DATABASE_URL` (e.g. Supabase project) + `AUTH_SECRET`
2. Real bank account details for transfer checkout (`BANK_*`)
3. Payment gateway contract + keys + webhook secret (optional at launch —
   bank transfer + WhatsApp works without it)
4. Image storage choice (`UPLOAD_DIR` on a VPS, or Supabase Storage/S3/Cloudinary)
5. Real product stock/photos/prices to replace SAMPLE listings; admin email(s)
6. Domain + hosting account (see docs/DEPLOYMENT.md, docs/COSTS.md)
