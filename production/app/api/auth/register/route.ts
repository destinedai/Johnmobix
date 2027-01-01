import { getDb, dbUnavailable } from "@/lib/db";
import { hashPassword, signSession, setSessionCookie } from "@/lib/auth";
import { registerSchema, parseError } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
export async function POST(req: Request) {
  const limited = rateLimit(req, "register", 10); if (limited) return limited;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const data = registerSchema.parse(await req.json());
    const admins = (process.env.ADMIN_EMAILS || "").split(",").map(s => s.trim().toLowerCase());
    const role = admins.includes(data.email) ? "admin" : "customer";
    const { rows } = await db.query(
      `INSERT INTO users (name,email,password_hash,role) VALUES ($1,$2,$3,$4)
       RETURNING id,email,role`, [data.name, data.email, hashPassword(data.password), role]);
    setSessionCookie(signSession(rows[0]));
    return Response.json({ user: rows[0] }, { status: 201 });
  } catch (e: any) {
    if (e?.code === "23505") return Response.json({ error: "Email already registered — sign in." }, { status: 409 });
    return parseError(e);
  }
}
