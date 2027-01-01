import "./globals.css";
import Link from "next/link";
import { StoreProvider } from "@/components/store";
import { waLink } from "@/lib/catalog";
export const metadata = { title: "JOHNMOBIX TML GADGETS ARENA — Phones & Gadgets in Eke Awka, Amawbia",
  icons: { icon: [{url:"/brand/favicon.svg",type:"image/svg+xml"},{url:"/brand/favicon.ico"},{url:"/brand/favicon-32.png",sizes:"32x32",type:"image/png"}], apple: "/brand/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
  openGraph: { title: "JOHNMOBIX TML GADGETS ARENA", images: ["/brand/logo.svg"] },
  description: "UK used (Grade A/B/C) and brand new iPhone, Samsung, Pixel, Tecno, Infinix, Xiaomi, tablets, laptops and accessories. Eke Awka, Amawbia. Mon–Sat 6am–6pm. WhatsApp 07067500343." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider>
    <div className="topbar"><div className="wrap">
      <span>📍 Eke Awka, Amawbia, Anambra State</span>
      <span>🕕 Mon–Sat 6:00am–6:00pm · Sunday closed</span>
      <a href="tel:+2347067500343">📞 07067500343</a>
    </div></div>
    <header className="site"><div className="wrap">
      <Link className="logo" href="/" aria-label="JOHNMOBIX TML GADGETS ARENA home">
        <picture><source media="(max-width:640px)" srcSet="/brand/logo-mobile.svg" type="image/svg+xml" />
        <source srcSet="/brand/logo.svg" type="image/svg+xml" />
        <img src="/brand/logo.svg" alt="JOHNMOBIX TML GADGETS ARENA — 07067500343" width={210} height={140} /></picture></Link>
      <nav className="main">
        <Link href="/shop/iphone">Shop</Link><Link href="/cart">Cart</Link>
        <Link href="/wishlist">Wishlist</Link><Link href="/track">Track order</Link>
        <Link href="/policies">Policies</Link><Link href="/contact">Contact</Link>
        <Link href="/login">Sign in</Link>
      </nav>
    </div></header>
    <main>{children}</main>
    <footer className="site"><div className="wrap">
      <img className="footer-logo" src="/brand/logo-mobile.svg" alt="JOHNMOBIX TML GADGETS ARENA" width={260} height={174} loading="lazy" />
      <p><strong style={{color:"#101828"}}>JOHNMOBIX TML GADGETS ARENA</strong> — Eke Awka, Amawbia, Anambra State ·
      Mon–Sat 6am–6pm, Sunday closed · WhatsApp 07067500343</p>
      <p>Sample listings with market-guide prices — confirm availability and final price on WhatsApp before payment.
      No cash refund after payment; covered faults are handled by repair, exchange or store credit (see Policies).</p>
      <p>© {new Date().getFullYear()} JOHNMOBIX TML.</p>
    </div></footer>
    <nav className="mobile-nav" aria-label="Mobile">
      <Link href="/"><img src="/brand/favicon-64.png" alt="" width={24} height={24} />Home</Link>
      <Link href="/shop/iphone">Shop</Link><Link href="/cart">Cart</Link>
      <Link href="/wishlist">Wishlist</Link><Link href="/contact">Contact</Link></nav>
    <a className="wa-float" target="_blank" rel="noopener" href={waLink("Hello JOHNMOBIX TML")}>💬 WhatsApp</a>
  </StoreProvider></body></html>;
}
