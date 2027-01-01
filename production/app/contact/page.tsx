import { waLink } from "@/lib/catalog";
export default function Contact() {
  return <section className="block"><div className="wrap">
    <h2>Contact JOHNMOBIX TML</h2>
    <div className="grid">
      <div className="card"><h3>📍 Main office</h3><p className="muted">Eke Awka, Amawbia, Anambra State<br/>Mon–Sat 6:00am–6:00pm · Sunday closed</p></div>
      <div className="card"><h3>💬 WhatsApp</h3><p className="muted">+234 816 827 1590</p>
        <a className="btn green" target="_blank" rel="noopener" href={waLink("Hello JOHNMOBIX TML")}>Chat now</a></div>
      <div className="card"><h3>📞 Call</h3><p className="muted"><a href="tel:+2348168271590">+234 816 827 1590</a></p></div>
    </div>
  </div></section>;
}
