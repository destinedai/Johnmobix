import { getDb, dbUnavailable } from "@/lib/db";
import { requireAdmin, isResponse } from "@/lib/auth";
import { z } from "zod";
import { parseError } from "@/lib/validation";
export async function GET() {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  const { rows } = await db.query(
    `SELECT code,customer_name AS name,phone,status,payment_method AS "paymentMethod",
            total_ngn AS "totalNgn",created_at AS "createdAt"
     FROM orders ORDER BY created_at DESC LIMIT 200`);
  return Response.json({ orders: rows });
}
// Admin verifies a bank transfer MANUALLY (checked the bank app) before marking paid.
const patchSchema = z.object({ code: z.string().min(3).max(30),
  status: z.enum(["pending_verification","paid","preparing","dispatched","delivered","cancelled"]) });
export async function PATCH(req: Request) {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const d = patchSchema.parse(await req.json());
    const { rows } = await db.query(
      `UPDATE orders SET status=$1, paid_at=CASE WHEN $1='paid' THEN now() ELSE paid_at END,
         updated_at=now() WHERE code=$2 RETURNING code,status`, [d.status, d.code]);
    if (!rows[0]) return Response.json({ error: "Order not found" }, { status: 404 });
    await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'order.status',$2)",
      [admin.id, JSON.stringify(d)]);
    return Response.json({ order: rows[0] });
  } catch (e) { return parseError(e); }
}
