import { getDb, dbUnavailable } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
// Tracking requires BOTH order code and the phone used — no browsing other orders.
export async function GET(req: Request) {
  const limited = rateLimit(req, "track", 20); if (limited) return limited;
  const db = getDb(); if (!db) return dbUnavailable();
  const url = new URL(req.url);
  const code = (url.searchParams.get("code") || "").trim().toUpperCase().slice(0, 30);
  const phone = (url.searchParams.get("phone") || "").replace(/[^\d+]/g, "").slice(0, 17);
  if (!code || phone.length < 10)
    return Response.json({ error: "Enter your order code and phone number." }, { status: 400 });
  const { rows } = await db.query(
    `SELECT code,status,total_ngn AS "totalNgn",delivery_id AS "deliveryId",created_at AS "createdAt"
     FROM orders WHERE code=$1 AND regexp_replace(phone,'[^0-9]','','g') LIKE '%'||right($2,10)`,
    [code, phone.replace(/\D/g, "")]);
  if (!rows[0]) return Response.json({ error: "No order found for that code + phone." }, { status: 404 });
  return Response.json({ order: rows[0] });
}
