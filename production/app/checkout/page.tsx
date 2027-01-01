"use client";
import { useState } from "react";
import { useStore } from "@/components/store";
import { DELIVERY, formatNgn } from "@/lib/catalog";
export default function Checkout() {
  const { cart, clear } = useStore();
  const [deliveryId, setDeliveryId] = useState<string>("pickup");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const subtotal = cart.reduce((s, i) => s + i.priceNgn * i.qty, 0);
  const fee = DELIVERY.find(d => d.id === deliveryId)?.feeNgn ?? 0;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: f.get("name"), phone: f.get("phone"), email: f.get("email") || "",
        deliveryId, address: f.get("address") || "", paymentMethod: f.get("paymentMethod"),
        items: cart.map(i => ({ productId: i.productId, qty: i.qty })) }) });
    const data = await res.json().catch(() => ({})); setBusy(false);
    if (!res.ok) { setError(data.error || "Checkout failed — order on WhatsApp instead."); return; }
    setResult(data); if (data.saved) clear();
  }
  if (result) return <section className="block"><div className="wrap">
    <h2>Order {result.code}</h2>
    <p className="notice">{result.note}<br/>Status: <b>{result.status.replaceAll("_", " ")}</b> ·
    Total: <b>{formatNgn(result.totalNgn)}</b>
    {result.bank && <><br/>Bank: {result.bank.bankName} · {result.bank.accountName} · {result.bank.accountNumber}</>}</p>
    {result.whatsappUrl && <p><a className="btn green" href={result.whatsappUrl} target="_blank" rel="noopener">Send order on WhatsApp</a></p>}
    <p className="muted">Keep your order code. Track it with your code + phone on the Track page.
    No cash refund after payment — see Policies.</p></div></section>;
  return <section className="block"><div className="wrap"><h2>Checkout</h2>
    {!cart.length ? <p className="muted">Your cart is empty.</p> :
    <form className="form" onSubmit={submit}>
      <label>Full name<input name="name" required minLength={2} /></label>
      <label>Phone / WhatsApp<input name="phone" required inputMode="tel" placeholder="0803 000 0000" /></label>
      <label>Email (optional)<input name="email" type="email" /></label>
      <label>Delivery<select value={deliveryId} onChange={e => setDeliveryId(e.target.value)}>
        {DELIVERY.map(d => <option key={d.id} value={d.id}>{d.label} — {d.feeNgn ? formatNgn(d.feeNgn) : "Free"}</option>)}
      </select></label>
      {deliveryId !== "pickup" && <label>Delivery address<textarea name="address" required rows={2} /></label>}
      <label>Payment<select name="paymentMethod">
        <option value="bank_transfer">Bank transfer (verified by store before marked paid)</option>
        <option value="whatsapp">Arrange on WhatsApp</option>
        <option value="gateway">Card / gateway (when switched on)</option>
      </select></label>
      <p className="price">Total {formatNgn(subtotal + fee)}</p>
      <p className="muted">Market-guide total for SAMPLE listings. Availability and final price are
      confirmed on WhatsApp before payment. No refund after payment.</p>
      {error && <p className="notice">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button>
    </form>}
  </div></section>;
}
