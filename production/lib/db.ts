import { Pool } from "pg";
let pool: Pool | null = null;
export function getDb(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null; // catalogue falls back to SAMPLE data; writes return 503 honestly
  if (!pool) pool = new Pool({ connectionString: url, max: 5,
    ssl: /sslmode=require|supabase/.test(url) ? { rejectUnauthorized: false } : undefined });
  return pool;
}
export const dbUnavailable = () => Response.json(
  { error: "Database not configured yet. Please order on WhatsApp +234 816 827 1590." }, { status: 503 });
