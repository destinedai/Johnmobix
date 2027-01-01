import crypto from "node:crypto";
import { getDb } from "@/lib/db";
// Configurable gateway webhook STUB (Paystack/Flutterwave shape).
// PLACEHOLDER signature check: HMAC-SHA512 of the raw body with PAYMENT_WEBHOOK_SECRET
// (Paystack style). Confirm the exact scheme in your provider's docs before go-live,
// and ALWAYS re-verify the transaction server-side with the provider API before
// marking an order paid. A browser redirect/callback alone never marks paid.
export async function POST(req: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) return Response.json({ error: "Payment gateway not configured" }, { status: 501 });
  const raw = await req.text();
  const signature = req.headers.get("x-paystack-signature") || req.headers.get("verif-hash") || "";
  const expected = crypto.createHmac("sha512", secret).update(raw).digest("hex");
  const ok = signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!ok) return Response.json({ error: "Invalid signature" }, { status: 401 });
  let event: any; try { event = JSON.parse(raw); } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  const reference = String(event?.data?.reference || event?.data?.tx_ref || "").slice(0, 120);
  const db = getDb();
  if (db && reference) {
    await db.query(`INSERT INTO payment_events (provider,reference,raw,verified)
      VALUES ($1,$2,$3,true) ON CONFLICT (provider,reference) DO NOTHING`,
      [process.env.PAYMENT_PROVIDER || "gateway", reference, raw]);
    // TODO(go-live): verify amount+status with provider API, then:
    // UPDATE orders SET status='paid', paid_at=now() WHERE payment_reference=$1 AND total_ngn=$2
  }
  return Response.json({ received: true });
}
