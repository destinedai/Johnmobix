// Logical backup: dumps every business table to one JSON file.
// Usage: DATABASE_URL=... node scripts/backup.mjs [outfile]
// For Supabase/Postgres hosts, pg_dump is also fine (see docs/BACKUP.md).
import fs from "node:fs"; import pg from "pg";
if (!process.env.DATABASE_URL) { console.error("Set DATABASE_URL first"); process.exit(1); }
const TABLES = ["users","categories","products","orders","order_items","wishlist_items","payment_events","audit_log","business_settings"];
const client = new pg.Client({ connectionString: process.env.DATABASE_URL,
  ssl: /sslmode=require|supabase/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined });
await client.connect();
const out = { app: "johnmobix-tml", createdAt: new Date().toISOString(), tables: {} };
for (const t of TABLES) {
  try { out.tables[t] = (await client.query(`SELECT * FROM ${t}`)).rows; }
  catch { out.tables[t] = []; }
}
await client.end();
const file = process.argv[2] || `johnmobix-backup-${new Date().toISOString().slice(0,10)}.json`;
fs.writeFileSync(file, JSON.stringify(out, null, 2));
console.log("backup written:", file,
  Object.entries(out.tables).map(([t,r]) => `${t}=${r.length}`).join(" "));
