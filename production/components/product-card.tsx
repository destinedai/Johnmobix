"use client";
import Link from "next/link";
import { Product, formatNgn, waLink } from "@/lib/catalog";
import { useStore } from "./store";
export default function ProductCard({ p }: { p: Product }) {
  const { add, toggleWish, wishlist } = useStore();
  return <article className="card">
    <div className="thumb">{p.imageUrl ? <img src={p.imageUrl} alt={p.name.replace("SAMPLE — ","")} loading="lazy" referrerPolicy="no-referrer" onError={(e)=>{e.currentTarget.src="/brand/logo-emblem.svg"}}/> : <img src="/brand/logo-emblem.svg" alt=""/>}</div>
    <span className="badge">SAMPLE</span><span className="badge cond">{p.condition}</span>
    <h3 style={{margin:"10px 0 4px"}}><Link href={`/product/${p.slug}`}>{p.name}</Link></h3>
    <p className="muted">{p.storage} · {p.availability} on WhatsApp before payment</p>
    <p className="price">{formatNgn(p.priceNgn)} <span className="muted" style={{fontSize:12,fontWeight:600}}>market-guide</span></p>
    <div className="row">
      <button className="btn" onClick={() => add({ productId: p.id, name: p.name, priceNgn: p.priceNgn })}>Add to cart</button>
      <button className="btn ghost" aria-label="Toggle wishlist" onClick={() => toggleWish(p.id)}>
        {wishlist.includes(p.id) ? "♥ Saved" : "♡ Wishlist"}</button>
      <a className="btn green" target="_blank" rel="noopener"
         href={waLink(`Hello JOHNMOBIX TML, I want to confirm availability and final price of ${p.name} (${p.condition}, ${p.storage})`)}>WhatsApp</a>
    </div>
  </article>;
}
