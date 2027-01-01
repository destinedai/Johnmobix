-- JOHNMOBIX TML — Postgres (Supabase-ready). Run: npm run db:migrate
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL, email text UNIQUE NOT NULL,
  password_hash text NOT NULL,               -- scrypt hash only, never plaintext
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS categories (
  slug text PRIMARY KEY, name text NOT NULL, sort int NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL, name text NOT NULL,
  category text NOT NULL REFERENCES categories(slug),
  condition text NOT NULL CHECK (condition IN ('Brand New','UK Grade A','UK Grade B','UK Grade C')),
  storage text DEFAULT '', price_ngn bigint NOT NULL CHECK (price_ngn >= 0),
  description text DEFAULT '', image_url text DEFAULT '',
  is_sample boolean NOT NULL DEFAULT true,   -- sample listings stay labelled
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  user_id uuid REFERENCES users(id),
  customer_name text NOT NULL, phone text NOT NULL, email text DEFAULT '',
  delivery_id text NOT NULL, delivery_fee_ngn bigint NOT NULL,
  address text DEFAULT '', subtotal_ngn bigint NOT NULL, total_ngn bigint NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('bank_transfer','whatsapp','gateway')),
  -- pending_verification = bank transfer claimed, NOT paid until admin/webhook verifies
  status text NOT NULL DEFAULT 'pending_payment' CHECK (status IN
    ('pending_payment','pending_verification','paid','preparing','dispatched','delivered','cancelled')),
  payment_reference text DEFAULT '', paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id), product_name text NOT NULL,
  unit_price_ngn bigint NOT NULL, qty int NOT NULL CHECK (qty > 0));
CREATE TABLE IF NOT EXISTS wishlist_items (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, product_id));
CREATE TABLE IF NOT EXISTS payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL, reference text NOT NULL, raw jsonb NOT NULL,
  verified boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, reference));
CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid, action text NOT NULL, detail jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category) WHERE is_active;
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone);
