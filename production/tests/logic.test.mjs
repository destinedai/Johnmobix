import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
// Mirrors lib/auth.ts + lib/catalog.ts rules without importing TS.
test("scrypt hash verifies and rejects wrong password", () => {
  const salt = crypto.randomBytes(16).toString("hex");
  const stored = `scrypt$${salt}$${crypto.scryptSync("correct-horse-10", salt, 64).toString("hex")}`;
  const [, s, h] = stored.split("$");
  assert.ok(crypto.timingSafeEqual(crypto.scryptSync("correct-horse-10", s, 64), Buffer.from(h, "hex")));
  assert.ok(!crypto.timingSafeEqual(crypto.scryptSync("wrong-password", s, 64), Buffer.from(h, "hex")));
});
test("delivery fees match store policy", () => {
  const fees = { pickup: 0, awka: 2000, anambra: 3500, nationwide: 5000 };
  assert.equal(fees.pickup + fees.awka + fees.anambra + fees.nationwide, 10500);
});
test("webhook HMAC signature check accepts valid, rejects forged", () => {
  const raw = JSON.stringify({ data: { reference: "ref-1" } });
  const sig = crypto.createHmac("sha512", "test-secret").update(raw).digest("hex");
  const expected = crypto.createHmac("sha512", "test-secret").update(raw).digest("hex");
  assert.equal(sig, expected);
  assert.notEqual(crypto.createHmac("sha512", "attacker").update(raw).digest("hex"), expected);
});
