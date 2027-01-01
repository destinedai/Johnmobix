# Security
- Passwords: scrypt + per-user salt; plaintext never stored/logged. Sessions:
  HS256 JWT in httpOnly, SameSite=Lax, Secure (production) cookie, 7-day expiry.
  Set a strong `AUTH_SECRET` (32+ random chars) in the host dashboard only.
- Authorization: admin APIs check role server-side on every request
  (`requireAdmin`); hiding UI is never the control. First admin = email listed
  in `ADMIN_EMAILS` at registration; afterwards change roles in the DB directly.
- Payments: orders start unpaid. Bank transfer → `pending_verification` until an
  admin verifies in the bank app. Gateway → signature-verified webhook +
  server-side re-verification with provider before `paid`. Never trust redirects,
  screenshots, or client-sent prices (checkout re-prices from DB/sample data).
- Input: zod schemas on all writes; parameterized SQL everywhere (no string-built queries).
- Rate limiting: per-IP fixed window on auth/checkout/track/admin/upload
  (in-memory per instance — use Redis/Upstash if running multiple instances).
- Headers: CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer/Permissions policy.
- Uploads: admin-only, size cap, MIME allowlist + magic-byte verification,
  random filenames. Serve uploads from object storage/CDN in production if possible.
- Secrets: only in host env vars / `.env.local` (git-ignored). Rotate
  `AUTH_SECRET`, DB password and gateway keys if ever exposed; never paste them in chat.
- Tracking endpoint requires order code + matching phone; login errors don't reveal if an email exists.
- TODO before scale: email verification + password reset, 2FA for admin,
  CAPTCHA on auth if abused, dependency updates (`npm audit`) monthly.
