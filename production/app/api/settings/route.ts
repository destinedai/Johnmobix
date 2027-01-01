import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";
/** Public storefront settings (contact, delivery fees, warranty, bank-for-checkout when owner-set). No secrets. */
export async function GET() {
  return Response.json({ settings: await getSettings(getDb()) });
}
