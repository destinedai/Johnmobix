"use client";
import { useEffect, useState } from "react";
// Admin UI is a convenience only — every admin API re-checks role server-side.
export default function Admin() {
  const [orders, setOrders] = useState<any[] | null>(null);
  const [msg, setMsg] = useState("");
  const [prod, setProd] = useState({ name:"", category:"iphone", condition:"UK Grade A", storage:"", priceNgn:0, stock:"", description:"", imageUrl:"", isSample:false });
  const [set, setSet] = useState<any>({});
  useEffect(() => { fetch("/api/admin/settings").then(r=>r.json()).then(d=>{ if(d.settings) setSet({
    whatsappNumber:d.settings.whatsappNumber, businessAddress:d.settings.businessAddress,
    openingHours:d.settings.openingHours, warrantyInfo:d.settings.warrantyInfo,
    bankName:d.settings.bank?.bankName||"", bankAccountName:d.settings.bank?.accountName||"",
    bankAccountNumber:d.settings.bank?.accountNumber||"",
    deliveryAwkaNgn:d.settings.deliveryFees.awka, deliveryAnambraNgn:d.settings.deliveryFees.anambra,
    deliveryNationwideNgn:d.settings.deliveryFees.nationwide }); }).catch(()=>{}); }, []);
  async function addProduct(e:any){ e.preventDefault();
    const body={...prod, priceNgn:Number(prod.priceNgn), stock: prod.stock===""?null:Number(prod.stock)};
    const r=await fetch("/api/admin/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>({})); setMsg(r.ok?`Product saved: ${d.product?.name} — now live on storefront`:(d.error||"Save failed")); }
  async function saveSettings(e:any){ e.preventDefault();
    const r=await fetch("/api/admin/settings",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(set)});
    const d=await r.json().catch(()=>({})); setMsg(r.ok?"Business settings saved":(d.error||"Save failed")); }
  async function upload(e:any){ const f=e.target.files?.[0]; if(!f) return;
    const fd=new FormData(); fd.append("file",f);
    const r=await fetch("/api/admin/upload",{method:"POST",body:fd});
    const d=await r.json().catch(()=>({})); setMsg(r.ok?`Image uploaded: ${d.fileName}`:(d.error||"Upload failed")); }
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
    <h3 style={{marginTop:28}}>Add product</h3>
    <form onSubmit={addProduct} className="grid" style={{gap:10,maxWidth:560}}>
      <input required placeholder="Name e.g. iPhone 13" value={prod.name} onChange={e=>setProd({...prod,name:e.target.value})} />
      <div className="row">
        <select value={prod.category} onChange={e=>setProd({...prod,category:e.target.value})}>
          {["iphone","samsung","pixel","tecno","infinix","xiaomi","tablets","laptops","smartwatches","earbuds","accessories"].map(c=><option key={c} value={c}>{c}</option>)}
        </select>
        <select value={prod.condition} onChange={e=>setProd({...prod,condition:e.target.value})}>
          {["Brand New","UK Grade A","UK Grade B","UK Grade C"].map(c=><option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="row">
        <input placeholder="Storage e.g. 128GB" value={prod.storage} onChange={e=>setProd({...prod,storage:e.target.value})} />
        <input required type="number" min="0" placeholder="Price ₦" value={prod.priceNgn||""} onChange={e=>setProd({...prod,priceNgn:Number(e.target.value)})} />
        <input type="number" min="0" placeholder="Stock (blank = confirm)" value={prod.stock} onChange={e=>setProd({...prod,stock:e.target.value})} />
      </div>
      <input placeholder="Image URL (https://…)" value={prod.imageUrl} onChange={e=>setProd({...prod,imageUrl:e.target.value})} />
      <label className="muted">Or upload image: <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} /></label>
      <textarea placeholder="Description — exact condition, battery health, what is included" value={prod.description} onChange={e=>setProd({...prod,description:e.target.value})} />
      <label className="muted"><input type="checkbox" checked={prod.isSample} onChange={e=>setProd({...prod,isSample:e.target.checked})} /> Sample listing (labelled)</label>
      <button className="btn">Save product</button>
    </form>
    <h3 style={{marginTop:28}}>Business settings</h3>
    <p className="muted">Bank details stay blank until the owner enters the real account here. Never invent them.</p>
    <form onSubmit={saveSettings} className="grid" style={{gap:10,maxWidth:560}}>
      {([["whatsappNumber","WhatsApp number"],["businessAddress","Business address"],["openingHours","Opening hours"],
         ["bankName","Bank name"],["bankAccountName","Account name"],["bankAccountNumber","Account number"]] as const).map(([k,label]) =>
        <input key={k} placeholder={label} value={set[k]||""} onChange={e=>setSet({...set,[k]:e.target.value})} />)}
      <div className="row">
        <input type="number" min="0" placeholder="Awka delivery ₦" value={set.deliveryAwkaNgn??""} onChange={e=>setSet({...set,deliveryAwkaNgn:Number(e.target.value)})} />
        <input type="number" min="0" placeholder="Anambra delivery ₦" value={set.deliveryAnambraNgn??""} onChange={e=>setSet({...set,deliveryAnambraNgn:Number(e.target.value)})} />
        <input type="number" min="0" placeholder="Nationwide delivery ₦" value={set.deliveryNationwideNgn??""} onChange={e=>setSet({...set,deliveryNationwideNgn:Number(e.target.value)})} />
      </div>
      <textarea placeholder="Warranty information" value={set.warrantyInfo||""} onChange={e=>setSet({...set,warrantyInfo:e.target.value})} />
      <button className="btn">Save settings</button>
    </form>
  </div></section>;
}
