import { getDb } from "@/lib/db";
import { CATEGORIES } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export async function GET() {
  const db = getDb();
  if (db) {
    try {
      const { rows } = await db.query("SELECT slug,name FROM categories ORDER BY sort,name");
      if (rows.length) return Response.json({ categories: rows, source: "database" });
    } catch { /* fall through to built-in list */ }
  }
  return Response.json({ categories: CATEGORIES.map(([slug, name]) => ({ slug, name })), source: "built-in" });
}
