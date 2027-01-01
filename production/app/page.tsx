import Link from "next/link";
import { CATEGORIES, SAMPLE_PRODUCTS, waLink } from "@/lib/catalog";
import ProductCard from "@/components/product-card";
export default function Home() {
  return <>
    <section className="hero"><div className="wrap">
      <picture><source media="(max-width:640px)" srcSet="/brand/logo-mobile.svg" type="image/svg+xml" />
      <source srcSet="/brand/logo.svg" type="image/svg+xml" />
      <img className="hero-logo" src="/brand/logo.svg" alt="JOHNMOBIX TML GADGETS ARENA — 07067500343" width={420} height={281} /></picture>
      <h1>UK used &amp; brand new phones, honestly graded.</h1>
      <p>iPhone, Samsung, Pixel, Tecno, Infinix, Xiaomi, tablets, laptops, smartwatches,
      earbuds and accessories — from our office at Eke Awka, Amawbia. UK Grade A/B/C is
      never mixed up with brand new, and availability is confirmed on WhatsApp before you pay.</p>
      <div className="row" style={{marginTop:20}}>
        <Link className="btn" href="/shop/iphone">Shop phones</Link>
        <a className="btn green" target="_blank" rel="noopener"
           href={waLink("Hello JOHNMOBIX TML, I want to make an enquiry")}>Chat on WhatsApp</a>
      </div>
      <div className="chips">{CATEGORIES.map(([slug, name]) =>
        <Link key={slug} className="chip" href={`/shop/${slug}`}>{name}</Link>)}</div>
    </div></section>
    <section className="block"><div className="wrap">
      <h2>Sample listings</h2>
      <p className="muted">Clearly labelled SAMPLE products with market-guide prices while real
      stock is loaded. No fake ratings, reviews, discounts or stock counts — confirm the exact
      unit, battery health and final price on WhatsApp.</p>
      <div className="grid">{SAMPLE_PRODUCTS.map(p => <ProductCard key={p.id} p={p} />)}</div>
    </div></section>
    <section className="block"><div className="wrap">
      <h2>How buying works</h2>
      <div className="grid">
        <div className="card"><h3>1. Confirm on WhatsApp</h3><p className="muted">We confirm availability, condition and final price before any payment.</p></div>
        <div className="card"><h3>2. Pay safely</h3><p className="muted">Bank transfer is verified by the store before an order is marked paid. Never share your PIN or OTP.</p></div>
        <div className="card"><h3>3. Pickup or delivery</h3><p className="muted">Free pickup at Eke Awka, Amawbia · Awka ₦2,000 · Anambra ₦3,500 · Nationwide ₦5,000.</p></div>
        <div className="card"><h3>Grades, explained</h3><p className="muted"><b>Grade A</b> near-mint · <b>Grade B</b> light marks · <b>Grade C</b> visible wear, fully tested · <b>Brand New</b> sealed. Photos of your exact unit on request.</p></div>
      </div>
    </div></section>
  </>;
}
