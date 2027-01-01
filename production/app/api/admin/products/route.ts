import { getDb, dbUnavailable } from "@/lib/db";
import { requireAdmin, isResponse } from "@/lib/auth";
import { productSchema, productPatchSchema, parseError } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
const COLS = `id,slug,name,category,condition,storage,price_ngn AS "priceNgn",stock,
  description,image_url AS "imageUrl",is_sample AS "isSample",is_active AS "isActive"`;
export async function GET() {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  const { rows } = await db.query(`SELECT ${COLS} FROM products ORDER BY created_at DESC LIMIT 500`);
  return Response.json({ products: rows });
}
export async function POST(req: Request) {
  const limited = rateLimit(req, "admin", 60); if (limited) return limited;
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const d = productSchema.parse(await req.json());
    const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80)
      + "-" + Date.now().toString(36);
    const { rows } = await db.query(
      `INSERT INTO products (slug,name,category,condition,storage,price_ngn,stock,description,image_url,is_sample)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING ${COLS}`,
      [slug, d.name, d.category, d.condition, d.storage, d.priceNgn, d.stock ?? null,
       d.description, d.imageUrl || "", d.isSample]);
    await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'product.create',$2)",
      [admin.id, JSON.stringify({ slug })]);
    return Response.json({ product: rows[0] }, { status: 201 });
  } catch (e) { return parseError(e); }
}
export async function PATCH(req: Request) {
  const limited = rateLimit(req, "admin", 60); if (limited) return limited;
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const d = productPatchSchema.parse(await req.json());
    const map: Record<string, string> = { name: "name", category: "category", condition: "condition",
      storage: "storage", priceNgn: "price_ngn", stock: "stock", description: "description",
      imageUrl: "image_url", isSample: "is_sample" };
    const sets: string[] = [], vals: unknown[] = [];
    for (const [k, col] of Object.entries(map))
      if ((d as any)[k] !== undefined) { vals.push((d as any)[k]); sets.push(`${col}=$${vals.length}`); }
    if (!sets.length) return Response.json({ error: "Nothing to update" }, { status: 400 });
    vals.push(d.id);
    const { rows } = await db.query(
      `UPDATE products SET ${sets.join(",")},is_active=true,updated_at=now() WHERE id=$${vals.length} RETURNING ${COLS}`, vals);
    if (!rows[0]) return Response.json({ error: "Product not found" }, { status: 404 });
    await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'product.update',$2)",
      [admin.id, JSON.stringify(d)]);
    return Response.json({ product: rows[0] });
  } catch (e) { return parseError(e); }
}
export async function DELETE(req: Request) {
  const limited = rateLimit(req, "admin", 60); if (limited) return limited;
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  const id = new URL(req.url).searchParams.get("id") || "";
  const { rows } = await db.query(
    `UPDATE products SET is_active=false,updated_at=now() WHERE id=$1 RETURNING ${COLS}`, [id]).catch(() => ({ rows: [] as any[] }));
  if (!rows[0]) return Response.json({ error: "Product not found" }, { status: 404 });
  await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'product.remove',$2)",
    [admin.id, JSON.stringify({ id })]);
  return Response.json({ product: rows[0], removed: true });
}
