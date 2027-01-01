import { CATEGORIES } from "@/lib/catalog";
export async function GET() {
  return Response.json({ categories: CATEGORIES.map(([slug, name]) => ({ slug, name })) });
}
