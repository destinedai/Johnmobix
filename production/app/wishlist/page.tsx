"use client";
import { useStore } from "@/components/store";
import { SAMPLE_PRODUCTS } from "@/lib/catalog";
import ProductCard from "@/components/product-card";
export default function Wishlist() {
  const { wishlist } = useStore();
  const items = SAMPLE_PRODUCTS.filter(p => wishlist.includes(p.id));
  return <section className="block"><div className="wrap"><h2>Wishlist</h2>
    {items.length ? <div className="grid">{items.map(p => <ProductCard key={p.id} p={p} />)}</div>
      : <p className="muted">Nothing saved yet — tap “♡ Wishlist” on any product.</p>}
  </div></section>;
}
