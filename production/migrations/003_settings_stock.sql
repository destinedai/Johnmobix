-- 003: inventory + admin-configurable business settings (idempotent)
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock int CHECK (stock IS NULL OR stock >= 0);
-- stock NULL = "confirm availability" (never invent a count); set a number only for real counted stock.
CREATE TABLE IF NOT EXISTS business_settings (
  key text PRIMARY KEY, value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now());
-- Known facts only. Bank fields stay EMPTY until the owner supplies/verifies them in Admin.
INSERT INTO business_settings (key, value) VALUES
  ('whatsapp_number','2348168271590'),
  ('business_address','Eke Awka, Amawbia, Anambra State'),
  ('opening_hours','Mon–Sat 6am–6pm, Sunday closed'),
  ('delivery_pickup_ngn','0'),('delivery_awka_ngn','2000'),
  ('delivery_anambra_ngn','3500'),('delivery_nationwide_ngn','5000'),
  ('warranty_info','UK-used devices are tested and graded (A/B/C) with condition disclosed before payment. No cash refund after payment — faulty items are repaired or exchanged under the store policy; confirm warranty period for your exact device on WhatsApp.'),
  ('bank_name',''),('bank_account_name',''),('bank_account_number','')
ON CONFLICT (key) DO NOTHING;
