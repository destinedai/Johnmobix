import crypto from "node:crypto";
export const newOrderCode = () =>
  "JM-" + new Date().toISOString().slice(0, 10).replaceAll("-", "") + "-" +
  crypto.randomBytes(3).toString("hex").toUpperCase();
// Payment truth: an order is NEVER "paid" from a browser claim. Only (a) a verified
// gateway webhook, or (b) an admin manually verifying a bank transfer, may set paid.
export type OrderStatus = "pending_payment" | "pending_verification" | "paid" |
  "preparing" | "dispatched" | "delivered" | "cancelled";
