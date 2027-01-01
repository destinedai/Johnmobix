import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, SAMPLE_PRODUCTS } from "@/lib/catalog";
import ProductCard from "@/components/product-card";
export default function Shop({ params }: { params: { category: string } }) {
  const cat = CATEGORIES.find(([slug]) => slug === params.category);
  if (!cat) notFound();
  const items = SAMPLE_PRODUCTS.filter(p => p.category === params.category);
  return <section className="block"><div className="wrap">
    <h2>{cat[1]}</h2>
    <div className="chips">{CATEGORIES.map(([slug, name]) =>
      <Link key={slug} className="chip" href={`/shop/${slug}`}>{name}</Link>)}</div>
    <p className="notice">SAMPLE listings, market-guide prices. Confirm availability and final price on WhatsApp (+234 816 827 1590) before payment.</p>
    {items.length ? <div className="grid">{items.map(p => <ProductCard key={p.id} p={p} />)}</div>
      : <p className="muted">No sample here yet — chat us on WhatsApp, we may have it in store.</p>}
  </div></section>;
}
