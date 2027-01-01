import crypto from "node:crypto";
import { cookies } from "next/headers";
// Passwords: scrypt (Node built-in, no native deps) with per-user salt. Never store plaintext.
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}
export function verifyPassword(password: string, stored: string): boolean {
  const [, salt, hash] = stored.split("$");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(candidate, Buffer.from(hash, "hex"));
}
export interface SessionUser { id: string; email: string; role: "customer" | "admin"; }
const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ chars)");
  return s;
}
// Minimal HS256 JWT (session token in httpOnly cookie). 7-day expiry.
export function signSession(user: SessionUser): string {
  const header = b64({ alg: "HS256", typ: "JWT" });
  const payload = b64({ ...user, exp: Math.floor(Date.now() / 1000) + 7 * 86400 });
  const sig = crypto.createHmac("sha256", secret()).update(`${header}.${payload}`).digest("base64url");
  return `${header}.${payload}.${sig}`;
}
export function verifySession(token?: string | null): SessionUser | null {
  if (!token) return null;
  const [header, payload, sig] = token.split(".");
  if (!header || !payload || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(`${header}.${payload}`).digest("base64url");
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!data.exp || data.exp < Date.now() / 1000) return null;
    return { id: data.id, email: data.email, role: data.role === "admin" ? "admin" : "customer" };
  } catch { return null; }
}
export function currentUser(): SessionUser | null {
  try { return verifySession(cookies().get("jm_session")?.value); } catch { return null; }
}
export function setSessionCookie(token: string) {
  cookies().set("jm_session", token, { httpOnly: true, sameSite: "lax",
    secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 86400 });
}
export function clearSessionCookie() { cookies().delete("jm_session"); }
/** Server-side admin gate — UI hiding is never authorization. */
export function requireAdmin(): SessionUser | Response {
  const user = currentUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  if (user.role !== "admin") return Response.json({ error: "Admin only" }, { status: 403 });
  return user;
}
export const isResponse = (v: unknown): v is Response => v instanceof Response;
