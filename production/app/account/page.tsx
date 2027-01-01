"use client";
import { useEffect, useState } from "react";
export default function Account() {
  const [user, setUser] = useState<any>(undefined);
  useEffect(() => { fetch("/api/auth/me").then(r => r.json()).then(d => setUser(d.user)).catch(() => setUser(null)); }, []);
  if (user === undefined) return <section className="block"><div className="wrap"><p className="muted">Loading…</p></div></section>;
  return <section className="block"><div className="wrap"><h2>Your account</h2>
    {user ? <><p className="muted">Signed in as {user.email} ({user.role}).</p>
      <button className="btn ghost" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/"; }}>Sign out</button></>
    : <p className="muted">You are not signed in. <a href="/login" style={{textDecoration:"underline"}}>Sign in</a></p>}
  </div></section>;
}
