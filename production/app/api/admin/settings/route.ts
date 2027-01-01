import { getDb, dbUnavailable } from "@/lib/db";
import { requireAdmin, isResponse } from "@/lib/auth";
import { settingsSchema, parseError } from "@/lib/validation";
import { getSettings, SETTING_KEYS } from "@/lib/settings";
export async function GET() {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  return Response.json({ settings: await getSettings(db) });
}
/** Owner-only business configuration. Bank details are stored only when the owner enters them here. */
export async function PATCH(req: Request) {
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const d = settingsSchema.parse(await req.json());
    for (const [field, key] of Object.entries(SETTING_KEYS)) {
      const v = (d as any)[field];
      if (v === undefined) continue;
      await db.query(
        `INSERT INTO business_settings (key,value,updated_at) VALUES ($1,$2,now())
         ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value,updated_at=now()`,
        [key, String(v)]);
    }
    // Audit field NAMES only — never log bank account numbers.
    await db.query("INSERT INTO audit_log (actor_id,action,detail) VALUES ($1,'settings.update',$2)",
      [admin.id, JSON.stringify({ fields: Object.keys(d) })]);
    return Response.json({ settings: await getSettings(db) });
  } catch (e) { return parseError(e); }
}
