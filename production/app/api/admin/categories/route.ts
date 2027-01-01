import { getDb, dbUnavailable } from "@/lib/db";
import { requireAdmin, isResponse } from "@/lib/auth";
import { categorySchema, parseError } from "@/lib/validation";
export async function GET() {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  const { rows } = await db.query("SELECT slug,name,sort FROM categories ORDER BY sort,name");
  return Response.json({ categories: rows });
}
export async function POST(req: Request) {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const d = categorySchema.parse(await req.json());
    const { rows } = await db.query(
      `INSERT INTO categories (slug,name,sort) VALUES ($1,$2,$3)
       ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name,sort=EXCLUDED.sort RETURNING slug,name,sort`,
      [d.slug, d.name, d.sort]);
    await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'category.upsert',$2)",
      [admin.id, JSON.stringify(d)]);
    return Response.json({ category: rows[0] }, { status: 201 });
  } catch (e) { return parseError(e); }
}
export async function DELETE(req: Request) {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  const slug = new URL(req.url).searchParams.get("slug") || "";
  const { rows: used } = await db.query("SELECT count(*)::int AS n FROM products WHERE category=$1", [slug]);
  if (used[0].n > 0)
    return Response.json({ error: `Category still has ${used[0].n} product(s) — move them first.` }, { status: 409 });
  const { rowCount } = await db.query("DELETE FROM categories WHERE slug=$1", [slug]);
  if (!rowCount) return Response.json({ error: "Category not found" }, { status: 404 });
  await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'category.delete',$2)",
    [admin.id, JSON.stringify({ slug })]);
  return Response.json({ removed: slug });
}
