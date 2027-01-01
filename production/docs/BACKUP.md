# Backup & recovery
- Database is the business record (users, products, orders, payments, audit).
  Supabase/Neon: enable their automated backups/PITR on paid tiers; on free
  tiers, schedule your own dump.
- Manual dump (any Postgres): `pg_dump "$DATABASE_URL" -Fc -f johnmobix-$(date +%F).dump`
  Restore: `pg_restore -d "$DATABASE_URL" --clean johnmobix-YYYY-MM-DD.dump`
- Schedule: daily dump kept 14 days + weekly kept 8 weeks, stored OFF the app
  server (owner's cloud drive / object storage with versioning). Test a restore
  into a scratch database monthly — an untested backup is a hope, not a backup.
- Uploaded images: back up `UPLOAD_DIR` / storage bucket with the same schedule.
- Code: keep this folder in a private Git repo; tag releases. `.env` values are
  NOT in git — keep a sealed copy of production secrets with the owner (password manager).
- Recovery order: new host → set env vars → restore DB → restore uploads → deploy → smoke-test checkout + admin login.

- App-level logical backup (no pg_dump needed):
  `DATABASE_URL=... npm run db:backup` → JSON file;
  restore into a migrated DB: `DATABASE_URL=... npm run db:restore -- <file>`.
  Tested 2027-01-01: backup restored into a fresh database, order row identical.
  Keep backup files private — they contain customer data and password hashes.
