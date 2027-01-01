"use client";
import { useState } from "react";
export default function Track() {
  const [out, setOut] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const res = await fetch(`/api/orders/track?code=${encodeURIComponent(String(f.get("code")))}&phone=${encodeURIComponent(String(f.get("phone")))}`);
    const data = await res.json().catch(() => ({}));
    setOut(res.ok ? `Order ${data.order.code}: ${data.order.status.replaceAll("_", " ")} · ₦${Number(data.order.totalNgn).toLocaleString("en-NG")}`
                  : (data.error || "Could not track that order. For help, WhatsApp +234 816 827 1590."));
  }
  return <section className="block"><div className="wrap"><h2>Track your order</h2>
    <form className="form" onSubmit={submit}>
      <label>Order code<input name="code" required placeholder="JM-20270101-ABC123" /></label>
      <label>Phone used for the order<input name="phone" required inputMode="tel" /></label>
      <button className="btn">Track</button>
    </form>{out && <p className="notice" style={{marginTop:16}}>{out}</p>}
  </div></section>;
}
