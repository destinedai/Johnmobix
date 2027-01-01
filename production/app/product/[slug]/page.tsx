import { notFound } from "next/navigation";
import { SAMPLE_PRODUCTS, formatNgn, waLink } from "@/lib/catalog";
import ProductCard from "@/components/product-card";
export default function ProductPage({ params }: { params: { slug: string } }) {
  const p = SAMPLE_PRODUCTS.find(x => x.slug === params.slug);
  if (!p) notFound();
  return <section className="block"><div className="wrap">
    <span className="badge">SAMPLE</span><span className="badge cond">{p.condition}</span>
    <h2 style={{marginTop:12}}>{p.name}</h2>
    <p className="price">{formatNgn(p.priceNgn)} <span className="muted">market-guide price</span></p>
    <p className="muted" style={{maxWidth:640}}>{p.description} Storage: {p.storage}.
    Availability: confirm on WhatsApp before payment. Inspect at pickup or on delivery.
    No cash refund after payment — see Policies.</p>
    <div style={{maxWidth:360}}><ProductCard p={p} /></div>
    <p><a className="btn green" target="_blank" rel="noopener"
      href={waLink(`Hello JOHNMOBIX TML, please send photos and confirm ${p.name} (${p.condition}, ${p.storage})`)}>Ask for photos on WhatsApp</a></p>
  </div></section>;
}
