// In-memory fixed-window limiter (per instance). For multi-instance production,
// swap the Map for Redis/Upstash — interface stays the same.
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimit(req: Request, bucket: string, limit = 30, windowMs = 60_000): Response | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `${bucket}:${ip}`, now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.reset < now) { hits.set(key, { count: 1, reset: now + windowMs }); return null; }
  if (++entry.count > limit)
    return Response.json({ error: "Too many requests — please wait a minute." }, { status: 429 });
  return null;
}
