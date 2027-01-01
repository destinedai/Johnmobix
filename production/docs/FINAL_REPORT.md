# JOHNMOBIX TML — Final Production Report (2027-01-01)

## Verdict
Code-complete and E2E-verified against a real local PostgreSQL. **Not yet
production-ready on the public domain** until the owner creates the production
database (Supabase steps below), sets secrets in the host dashboard, enters real
bank details + real stock in Admin, and approves cutover. The existing public
site (https://johnmobix-tml.vercel.app/) and DestinedFX Analyzer were not
modified or deleted. PR #6 stays draft.

## Completed this round
- Migration `003_settings_stock.sql`: `products.stock` (NULL = confirm
  availability, never an invented count) + `business_settings` table seeded
  with known facts only (WhatsApp +234 816 827 1590, Eke Awka Amawbia,
  Mon–Sat 6am–6pm Sun closed, delivery 0/₦2,000/₦3,500/₦5,000, warranty text).
  Bank fields empty until owner enters them.
- Admin APIs (server-side role check on every route): product
  create/list/edit/remove(soft), category create/list/delete (409 if in use),
  business settings get/update (audit logs field names only, never account
  numbers), image upload (magic-byte + MIME + size), orders list/status.
- Admin UI: orders + add-product form (grade A/B/C / Brand New, stock, image
  URL/upload, SAMPLE flag) + business-settings form (bank, WhatsApp, address,
  hours, delivery fees, warranty).
- Checkout: server-side re-pricing, delivery fee + bank from settings, stock
  check + decrement in the order transaction, bank transfer starts
  `pending_verification` — never paid from a receipt/screenshot; only admin
  bank verification or a verified gateway webhook marks paid.
- Public `/api/settings`, DB-backed `/api/categories`, stock in `/api/products`.
- `scripts/backup.mjs` / `scripts/restore.mjs` logical backup+restore.

## E2E evidence (local PostgreSQL 19, embedded; app `next start`)
37/37 PASS: DB products/categories/settings (bank null), customer+admin
register, wrong-password 401, login, session, customer 403 on admin
orders/products/settings/upload, anon 401, product create Grade B → storefront
immediately, edit price/grade/stock, category create → storefront, valid PNG
upload 201 / fake image 400, settings save (test bank, local only), checkout
saved `pending_verification`, total ₦1,262,500 = 2×₦630,000 + ₦2,500 settings
fee, stock 2→0, out-of-stock 409, order in admin, customer cannot mark paid,
admin paid → dispatched, tracking code+phone OK / wrong phone 404, webhook
unconfigured 501 (not paid), product remove → off storefront, category delete,
homepage 200.
- Persistence: app killed + restarted → order tracking + settings intact.
- Backup/restore: backup (users=2 products=4 orders=1 settings=11) restored
  into a fresh database; order row verified identical.
- `npm run typecheck` ✅, `npm test` 3/3 ✅, `npm run build` ✅ (30 routes).
  `npm audit` endpoint errored in sandbox — re-run before go-live.

## Database status
Local test DB only. No production DATABASE_URL exists yet — none was fabricated.
Provider: **Supabase Postgres** (plain Postgres via DATABASE_URL; Neon/VPS also work).

### Owner steps to create production DB (no secrets in chat)
1. supabase.com → sign in with the business email → New project
   (name `johnmobix-tml`, region closest to Nigeria e.g. EU West, strong DB
   password saved in a password manager — never paste it in chat).
2. Project → Connect → **Transaction pooler** connection string → this is
   `DATABASE_URL` (replace `[YOUR-PASSWORD]`). Keep it only in the host
   dashboard / secure vault.
3. In Vercel project `johnmobix-tml-production-preview` (later the production
   project) → Settings → Environment Variables, add for Production+Preview:
   `DATABASE_URL`, `AUTH_SECRET` (32+ random chars, generate in password
   manager), `ADMIN_EMAILS` (owner email), `NEXT_PUBLIC_WHATSAPP_NUMBER=2348168271590`,
   `NEXT_PUBLIC_SITE_URL=https://johnmobix-tml.vercel.app`.
   Leave `BANK_*`/`PAYMENT_*` blank — bank is entered in Admin → Business
   settings; gateway keys only after contracting Paystack/Flutterwave.
4. Run migrations once from a trusted machine:
   `DATABASE_URL='…' npm run db:migrate && DATABASE_URL='…' npm run db:seed`
   (seed = categories + labelled SAMPLE products only).
5. Redeploy preview, register the owner email (becomes admin via ADMIN_EMAILS),
   enter real bank details + real stock in Admin, place a small test order,
   verify in bank app, then approve domain cutover.

## Security findings
Good: scrypt passwords, httpOnly JWT sessions, server-side admin gate,
parameterized SQL, zod validation, rate limits, security headers/CSP, upload
magic-byte checks, no account enumeration, phone-gated tracking, audit log.
Open: email verification/password reset, admin 2FA, CAPTCHA if abused,
object-storage adapter for uploads on Vercel (disk is ephemeral — use Supabase
Storage), gateway webhook must confirm provider signature scheme + server-side
re-verification before enabling, `npm audit` re-run, rotate secrets if exposed.

## Costs (planning ranges, verify before buying — nothing purchased)
- Launch: Vercel Hobby $0 (check commercial terms) + Supabase Free $0 +
  domain ~₦15k–30k/yr → ~₦15k–30k/yr.
- Steady shop: Vercel Pro ~$20/mo + Supabase Pro ~$25/mo = ~$45/mo (~$540/yr),
  or small VPS ~$6–12/mo all-in (~$72–144/yr) + domain.
- Payments: bank transfer/WhatsApp ₦0 fees; gateway ~1.5%+flat per success.

## Domain connection (after owner approves cutover)
Vercel project → Settings → Domains → add domain → at registrar add the
A/CNAME records Vercel shows → wait for HTTPS auto-issue → set
`NEXT_PUBLIC_SITE_URL` to the domain → redeploy → smoke-test checkout/admin.
Do not point the public domain at the new app until DB+auth+checkout verified
on the preview with production env vars.

## Remaining business info / credentials
Production DATABASE_URL + AUTH_SECRET (owner creates, host dashboard only),
real bank details (Admin settings), real inventory/photos/prices replacing
SAMPLE, ADMIN_EMAILS owner email, image-storage choice, optional gateway
contract/keys, custom domain + cutover approval.
