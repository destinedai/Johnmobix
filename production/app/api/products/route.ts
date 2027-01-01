import { getDb } from "@/lib/db";
import { SAMPLE_PRODUCTS } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || "";
  const q = (searchParams.get("q") || "").toLowerCase().slice(0, 80);
  const db = getDb();
  if (db) {
    const { rows } = await db.query(
      `SELECT id, slug, name, category, condition, storage, price_ngn AS "priceNgn",
              description, image_url AS "imageUrl", is_sample AS "isSample", stock
       FROM products WHERE is_active AND ($1='' OR category=$1)
         AND ($2='' OR lower(name) LIKE '%'||$2||'%') ORDER BY created_at DESC LIMIT 200`,
      [category, q]);
    return Response.json({ products: rows, source: "database" });
  }
  const products = SAMPLE_PRODUCTS.filter(p =>
    (!category || p.category === category) && (!q || p.name.toLowerCase().includes(q)));
  return Response.json({ products, source: "sample-fallback (DATABASE_URL not set)" });
}
