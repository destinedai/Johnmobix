import { getDb, dbUnavailable } from "@/lib/db";
import { verifyPassword, signSession, setSessionCookie } from "@/lib/auth";
import { loginSchema, parseError } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
export async function POST(req: Request) {
  const limited = rateLimit(req, "login", 10); if (limited) return limited;
  const db = getDb(); if (!db) return dbUnavailable();
  try {
    const data = loginSchema.parse(await req.json());
    const { rows } = await db.query(
      "SELECT id,email,role,password_hash FROM users WHERE email=$1", [data.email]);
    // Same error whether email exists or not (no account enumeration).
    if (!rows[0] || !verifyPassword(data.password, rows[0].password_hash))
      return Response.json({ error: "Invalid email or password" }, { status: 401 });
    const user = { id: rows[0].id, email: rows[0].email, role: rows[0].role };
    setSessionCookie(signSession(user));
    return Response.json({ user });
  } catch (e) { return parseError(e); }
}
