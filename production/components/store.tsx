"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export interface CartItem { productId: string; name: string; priceNgn: number; qty: number; }
interface Store { cart: CartItem[]; wishlist: string[];
  add: (i: Omit<CartItem, "qty">) => void; remove: (id: string) => void;
  setQty: (id: string, qty: number) => void; toggleWish: (id: string) => void; clear: () => void; }
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  useEffect(() => { try {
    setCart(JSON.parse(localStorage.getItem("jm_cart") || "[]"));
    setWishlist(JSON.parse(localStorage.getItem("jm_wishlist") || "[]"));
  } catch {} }, []);
  useEffect(() => { localStorage.setItem("jm_cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("jm_wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  const store: Store = { cart, wishlist,
    add: i => setCart(c => { const f = c.find(x => x.productId === i.productId);
      return f ? c.map(x => x.productId === i.productId ? { ...x, qty: Math.min(10, x.qty + 1) } : x)
               : [...c, { ...i, qty: 1 }]; }),
    remove: id => setCart(c => c.filter(x => x.productId !== id)),
    setQty: (id, qty) => setCart(c => c.map(x => x.productId === id ? { ...x, qty: Math.max(1, Math.min(10, qty)) } : x)),
    toggleWish: id => setWishlist(w => w.includes(id) ? w.filter(x => x !== id) : [...w, id]),
    clear: () => setCart([]) };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
export function useStore() { const s = useContext(Ctx); if (!s) throw new Error("StoreProvider missing"); return s; }
