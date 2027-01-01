import fs from "node:fs"; import pg from "pg";
if (!process.env.DATABASE_URL) { console.error("Set DATABASE_URL first (see .env.example)"); process.exit(1); }
const client = new pg.Client({ connectionString: process.env.DATABASE_URL,
  ssl: /sslmode=require|supabase/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined });
await client.connect();
for (const f of ["migrations/001_init.sql","migrations/003_settings_stock.sql"]) { await client.query(fs.readFileSync(f, "utf8")); console.log("applied", f); }
await client.end();
