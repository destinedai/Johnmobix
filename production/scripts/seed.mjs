import fs from "node:fs"; import pg from "pg";
if (!process.env.DATABASE_URL) { console.error("Set DATABASE_URL first (see .env.example)"); process.exit(1); }
const client = new pg.Client({ connectionString: process.env.DATABASE_URL,
  ssl: /sslmode=require|supabase/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined });
await client.connect();
await client.query(fs.readFileSync("migrations/002_seed.sql", "utf8"));
console.log("seeded categories + SAMPLE products"); await client.end();
