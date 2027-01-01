"use client";
import Link from "next/link";
import { useStore } from "@/components/store";
import { formatNgn } from "@/lib/catalog";
export default function Cart() {
  const { cart, setQty, remove } = useStore();
  const subtotal = cart.reduce((s, i) => s + i.priceNgn * i.qty, 0);
  return <section className="block"><div className="wrap"><h2>Your cart</h2>
    {!cart.length ? <p className="muted">Cart is empty. <Link href="/shop/iphone" style={{textDecoration:"underline"}}>Browse phones</Link></p> : <>
    <table><thead><tr><th>Item (SAMPLE)</th><th>Qty</th><th>Price</th><th></th></tr></thead>
    <tbody>{cart.map(i => <tr key={i.productId}><td>{i.name}</td>
      <td><input type="number" min={1} max={10} value={i.qty} style={{width:70,margin:0}}
        onChange={e => setQty(i.productId, Number(e.target.value))} /></td>
      <td>{formatNgn(i.priceNgn * i.qty)}</td>
      <td><button className="btn ghost" onClick={() => remove(i.productId)}>Remove</button></td></tr>)}</tbody></table>
    <p className="price">Subtotal {formatNgn(subtotal)} <span className="muted">+ delivery at checkout</span></p>
    <Link className="btn" href="/checkout">Go to checkout</Link></>}
  </div></section>;
}
