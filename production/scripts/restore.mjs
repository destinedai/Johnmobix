// Restore a scripts/backup.mjs JSON file into DATABASE_URL (run migrations first).
// Usage: DATABASE_URL=... node scripts/restore.mjs <backup.json>
// WARNING: replaces current table contents. Test on a scratch database first.
import fs from "node:fs"; import pg from "pg";
if (!process.env.DATABASE_URL || !process.argv[2]) {
  console.error("Usage: DATABASE_URL=... node scripts/restore.mjs <backup.json>"); process.exit(1);
}
const data = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const ORDER = ["users","categories","products","orders","order_items","wishlist_items","payment_events","audit_log","business_settings"];
const client = new pg.Client({ connectionString: process.env.DATABASE_URL,
  ssl: /sslmode=require|supabase/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query(`TRUNCATE ${ORDER.join(",")} RESTART IDENTITY CASCADE`);
  for (const t of ORDER) {
    for (const row of data.tables[t] || []) {
      const cols = Object.keys(row);
      await client.query(
        `INSERT INTO ${t} (${cols.join(",")}) VALUES (${cols.map((_,i)=>`$${i+1}`).join(",")})
         ON CONFLICT DO NOTHING`,
        cols.map(c => row[c] !== null && typeof row[c] === "object" ? JSON.stringify(row[c]) : row[c]));
    }
    console.log("restored", t, (data.tables[t] || []).length);
  }
  await client.query("COMMIT");
  console.log("restore complete");
} catch (e) { await client.query("ROLLBACK"); throw e; }
await client.end();
