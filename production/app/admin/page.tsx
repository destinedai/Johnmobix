"use client";
import { useEffect, useState } from "react";
// Admin UI is a convenience only — every admin API re-checks role server-side.
export default function Admin() {
  const [orders, setOrders] = useState<any[] | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/admin/orders").then(async r => {
    const d = await r.json().catch(() => ({}));
    if (r.ok) setOrders(d.orders); else setMsg(d.error || "Admin access required.");
  }); }, []);
  async function setStatus(code: string, status: string) {
    const res = await fetch("/api/admin/orders", { method: "PATCH",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, status }) });
    const d = await res.json().catch(() => ({}));
    setMsg(res.ok ? `${code} → ${status}` : (d.error || "Update failed"));
  }
  return <section className="block"><div className="wrap"><h2>Admin — orders</h2>
    <p className="notice">Only mark <b>paid</b> after you have seen the money in the bank app
    (or a verified gateway webhook does it). A customer screenshot alone is not proof.</p>
    {msg && <p className="notice" style={{marginTop:12}}>{msg}</p>}
    {orders && <table style={{marginTop:16}}><thead><tr><th>Code</th><th>Customer</th><th>Status</th><th>Total</th><th>Action</th></tr></thead>
      <tbody>{orders.map(o => <tr key={o.code}><td>{o.code}</td><td>{o.name}<br/>{o.phone}</td>
        <td>{o.status}</td><td>₦{Number(o.totalNgn).toLocaleString("en-NG")}</td>
        <td><div className="row">
          <button className="btn ghost" onClick={() => setStatus(o.code, "paid")}>Verify paid</button>
          <button className="btn ghost" onClick={() => setStatus(o.code, "dispatched")}>Dispatched</button>
          <button className="btn ghost" onClick={() => setStatus(o.code, "delivered")}>Delivered</button>
        </div></td></tr>)}</tbody></table>}
    <p className="muted">Add products / upload images via the admin APIs (POST /api/admin/products,
    POST /api/admin/upload) — see README. A fuller admin dashboard can be layered on later.</p>
  </div></section>;
}
