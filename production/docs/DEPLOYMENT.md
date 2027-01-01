# Deployment (portable — pick one)
Common steps: set env vars from `.env.example` in the host (never commit them),
run `npm run db:migrate && npm run db:seed` once against production
`DATABASE_URL`, then deploy. Point the domain's DNS at the host; HTTPS is
automatic on Vercel/most PaaS, or via Caddy/Nginx+Let's Encrypt on a VPS.

## Option A — Vercel + Supabase (least ops)
1. Create Supabase project → copy pooled Postgres connection string → `DATABASE_URL`.
2. Import this folder/repo into Vercel; set env vars; deploy.
3. Images: use Supabase Storage (add adapter) — Vercel disk is ephemeral, so
   `UPLOAD_DIR` does not persist there.
## Option B — Small VPS (cheapest at steady state, full control)
1. Node 20 + Postgres on the box (or managed Postgres elsewhere).
2. `npm ci && npm run build`, run `npm start` behind Caddy/Nginx (HTTPS + proxy).
3. `UPLOAD_DIR=/var/www/johnmobix/uploads` (outside the repo), daily pg_dump cron.
## Option C — Railway/Render/Fly
Same env vars + managed Postgres add-on; attach a volume if using `UPLOAD_DIR`.

Go-live order: DB + secrets → migrate/seed → deploy → replace SAMPLE products
with real stock via admin → verify bank details shown at checkout → test a
real ₦-small order end-to-end → only then announce. Gateway (Paystack/
Flutterwave) can be switched on later without changing order flow: set
`PAYMENT_*`, point the provider webhook at `/api/payments/webhook`, confirm
the signature scheme in provider docs, and enable server-side verification.
