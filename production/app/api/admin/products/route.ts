import { getDb, dbUnavailable } from "@/lib/db";
import { requireAdmin, isResponse } from "@/lib/auth";
import { productSchema, parseError } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
export async function POST(req: Request) {
  const limited = rateLimit(req, "admin", 60); if (limited) return limited;
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const d = productSchema.parse(await req.json());
    const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80)
      + "-" + Date.now().toString(36);
    const { rows } = await db.query(
      `INSERT INTO products (slug,name,category,condition,storage,price_ngn,description,image_url,is_sample)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id,slug`,
      [slug, d.name, d.category, d.condition, d.storage, d.priceNgn, d.description, d.imageUrl || "", d.isSample]);
    await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'product.create',$2)",
      [admin.id, JSON.stringify({ slug })]);
    return Response.json({ product: rows[0] }, { status: 201 });
  } catch (e) { return parseError(e); }
}
