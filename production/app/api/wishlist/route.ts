import { getDb, dbUnavailable } from "@/lib/db";
import { currentUser } from "@/lib/auth";
// Guests keep wishlist in localStorage; signed-in users sync to DB.
export async function GET() {
  const user = currentUser();
  if (!user) return Response.json({ productIds: [], guest: true });
  const db = getDb(); if (!db) return dbUnavailable();
  const { rows } = await db.query(
    "SELECT product_id FROM wishlist_items WHERE user_id=$1", [user.id]);
  return Response.json({ productIds: rows.map(r => r.product_id) });
}
export async function POST(req: Request) {
  const user = currentUser();
  if (!user) return Response.json({ error: "Sign in to sync wishlist" }, { status: 401 });
  const db = getDb(); if (!db) return dbUnavailable();
  const { productId } = await req.json().catch(() => ({}));
  if (typeof productId !== "string") return Response.json({ error: "productId required" }, { status: 400 });
  await db.query(`INSERT INTO wishlist_items (user_id,product_id) VALUES ($1,$2)
    ON CONFLICT DO NOTHING`, [user.id, productId]);
  return Response.json({ ok: true });
}
