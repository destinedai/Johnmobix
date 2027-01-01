# Costs — economical options (verify current pricing before buying)
Prices change; treat these as planning ranges, not quotes. Nothing here was purchased.
- **Cheapest credible launch:** Vercel Hobby (free, non-commercial limits — check
  terms) or a small VPS (~$4–6/mo) + Supabase/Neon free Postgres tier + domain
  (~₦15k–30k/yr for .com.ng/.ng, varies). Total can start near domain-only.
- **Steady small shop:** VPS $6–12/mo (app + Postgres + uploads on one box) or
  Vercel Pro (~$20/mo) + Supabase Pro (~$25/mo) if traffic/orders grow.
- **Payments:** bank transfer + WhatsApp = ₦0 fees. Paystack/Flutterwave charge
  per successful transaction (roughly ~1.5% + flat fee locally, capped — confirm
  on their pricing pages); no monthly fee typically.
- **Images:** keep on the VPS disk at first (₦0); move to object storage only
  when volume demands it. Compress photos before upload to save bandwidth.
- **Email/SMS:** not required at launch (WhatsApp is the channel). Add later only if needed.
Rule: start on free/small tiers, upgrade on evidence (slow queries, storage, traffic), not fear.
