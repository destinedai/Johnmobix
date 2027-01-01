import "./globals.css";
import Link from "next/link";
import { StoreProvider } from "@/components/store";
import { waLink } from "@/lib/catalog";
export const metadata = { title: "JOHNMOBIX TML — Phones & Gadgets in Eke Awka, Amawbia",
  description: "UK used (Grade A/B/C) and brand new iPhone, Samsung, Pixel, Tecno, Infinix, Xiaomi, tablets, laptops and accessories. Eke Awka, Amawbia. Mon–Sat 6am–6pm. WhatsApp +234 816 827 1590." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><StoreProvider>
    <div className="topbar"><div className="wrap">
      <span>📍 Eke Awka, Amawbia, Anambra State</span>
      <span>🕕 Mon–Sat 6:00am–6:00pm · Sunday closed</span>
      <a href="tel:+2348168271590">📞 +234 816 827 1590</a>
    </div></div>
    <header className="site"><div className="wrap">
      <Link className="logo" href="/">JOHNMOBIX <span>TML</span><small>PHONES · GADGETS</small></Link>
      <nav className="main">
        <Link href="/shop/iphone">Shop</Link><Link href="/cart">Cart</Link>
        <Link href="/wishlist">Wishlist</Link><Link href="/track">Track order</Link>
        <Link href="/policies">Policies</Link><Link href="/contact">Contact</Link>
        <Link href="/login">Sign in</Link>
      </nav>
    </div></header>
    <main>{children}</main>
    <footer className="site"><div className="wrap">
      <p><strong style={{color:"#101828"}}>JOHNMOBIX TML</strong> — Eke Awka, Amawbia, Anambra State ·
      Mon–Sat 6am–6pm, Sunday closed · WhatsApp +234 816 827 1590</p>
      <p>Sample listings with market-guide prices — confirm availability and final price on WhatsApp before payment.
      No cash refund after payment; covered faults are handled by repair, exchange or store credit (see Policies).</p>
      <p>© {new Date().getFullYear()} JOHNMOBIX TML.</p>
    </div></footer>
    <a className="wa-float" target="_blank" rel="noopener" href={waLink("Hello JOHNMOBIX TML")}>💬 WhatsApp</a>
  </StoreProvider></body></html>;
}
