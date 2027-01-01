"use client";
import { useState } from "react";
export default function Page() {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body: any = { email: f.get("email"), password: f.get("password") };
    body.name = f.get('name');
    const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Done — you are signed in." : (data.error || "Failed. Accounts switch on when the database is connected; you can still order on WhatsApp."));
  }
  return (
    <section className="block"><div className="wrap"><h2>Create account</h2>
    <form className="form" onSubmit={submit}>
      <label>Name<input name="name" required /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required minLength={10} /></label>
      <button className="btn">Create account</button>
    </form>{msg && <p className="notice" style={{ marginTop: 16 }}>{msg}</p>}
  </div></section>
  );
}
