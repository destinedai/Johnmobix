import { getDb, dbUnavailable } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { checkoutSchema, parseError } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { DELIVERY, SAMPLE_PRODUCTS, waLink } from "@/lib/catalog";
import { newOrderCode } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
export async function POST(req: Request) {
  const limited = rateLimit(req, "checkout", 20); if (limited) return limited;
  try {
    const data = checkoutSchema.parse(await req.json());
    const baseDelivery = DELIVERY.find(d => d.id === data.deliveryId)!;
    const db = getDb();
    const settings = await getSettings(db);
    const delivery = { ...baseDelivery, feeNgn: settings.deliveryFees[data.deliveryId] ?? baseDelivery.feeNgn };
    // Resolve prices SERVER-side — never trust client-sent prices.
    let lines: { id: string | null; name: string; priceNgn: number; qty: number }[] = [];
    if (db) {
      for (const item of data.items) {
        const { rows } = await db.query(
          "SELECT id,name,price_ngn,stock FROM products WHERE (id::text=$1 OR slug=$1) AND is_active", [item.productId]);
        if (!rows[0]) return Response.json({ error: "An item is no longer available — confirm on WhatsApp." }, { status: 400 });
        if (rows[0].stock !== null && rows[0].stock < item.qty)
          return Response.json({ error: `Only ${rows[0].stock} left of ${rows[0].name} — confirm on WhatsApp.` }, { status: 409 });
        lines.push({ id: rows[0].id, name: rows[0].name, priceNgn: Number(rows[0].price_ngn), qty: item.qty });
      }
    } else {
      for (const item of data.items) {
        const p = SAMPLE_PRODUCTS.find(s => s.id === item.productId || s.slug === item.productId);
        if (!p) return Response.json({ error: "Unknown sample item." }, { status: 400 });
        lines.push({ id: null, name: p.name, priceNgn: p.priceNgn, qty: item.qty });
      }
    }
    const subtotal = lines.reduce((s, l) => s + l.priceNgn * l.qty, 0);
    const total = subtotal + delivery.feeNgn;
    const code = newOrderCode();
    // Bank transfer / gateway: order starts UNPAID. Only admin verification or a
    // verified webhook may mark it paid (see admin/orders + payments/webhook).
    const status = data.paymentMethod === "bank_transfer" ? "pending_verification" : "pending_payment";
    if (!db) {
      // No database yet: do not fake a saved order — hand off to WhatsApp honestly.
      const msg = `Hello JOHNMOBIX TML, I want to order (${code}):\n` +
        lines.map(l => `- ${l.name} x${l.qty}`).join("\n") +
        `\nDelivery: ${delivery.label}\nTotal (market-guide): ₦${total.toLocaleString("en-NG")}\nName: ${data.name}\nPhone: ${data.phone}`;
      return Response.json({ saved: false, code, totalNgn: total, status,
        note: "Online order saving is not switched on yet — send this order on WhatsApp to confirm availability and final price before payment.",
        whatsappUrl: waLink(msg) });
    }
    const user = currentUser();
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        `INSERT INTO orders (code,user_id,customer_name,phone,email,delivery_id,delivery_fee_ngn,
           address,subtotal_ngn,total_ngn,payment_method,status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id,code,status,total_ngn`,
        [code, user?.id ?? null, data.name, data.phone, data.email || "", data.deliveryId,
         delivery.feeNgn, data.address, subtotal, total, data.paymentMethod, status]);
      for (const l of lines) {
        if (l.id) await client.query(
          "UPDATE products SET stock=stock-$1,updated_at=now() WHERE id=$2 AND stock IS NOT NULL AND stock>=$1",
          [l.qty, l.id]);
        await client.query(`INSERT INTO order_items (order_id,product_id,product_name,unit_price_ngn,qty)
          VALUES ($1,$2,$3,$4,$5)`, [rows[0].id, l.id, l.name, l.priceNgn, l.qty]);
      }
      await client.query("COMMIT");
      const bank = settings.bank;
      return Response.json({ saved: true, code, status, totalNgn: total, bank,
        note: bank ? "Transfer, then send your receipt on WhatsApp. Order is marked paid only after the store verifies it."
                   : "Confirm bank details on WhatsApp before transferring. Never transfer to an account sent by an unknown number." },
        { status: 201 });
    } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
  } catch (e) { return parseError(e); }
}
