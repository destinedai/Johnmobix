import { z } from "zod";
export const emailSchema = z.string().trim().toLowerCase().email().max(254);
export const passwordSchema = z.string().min(10, "Password must be at least 10 characters").max(128);
export const phoneSchema = z.string().trim().regex(/^\+?[0-9\s-]{10,17}$/, "Enter a valid phone/WhatsApp number");
export const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: emailSchema, password: passwordSchema });
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });
export const checkoutSchema = z.object({
  name: z.string().trim().min(2).max(80), phone: phoneSchema, email: emailSchema.optional().or(z.literal("")),
  deliveryId: z.enum(["pickup", "awka", "anambra", "nationwide"]),
  address: z.string().trim().max(300).optional().default(""),
  paymentMethod: z.enum(["bank_transfer", "whatsapp", "gateway"]),
  items: z.array(z.object({ productId: z.string().min(1).max(80),
    qty: z.number().int().min(1).max(10) })).min(1).max(30),
}).refine(d => d.deliveryId === "pickup" || d.address.length >= 8,
  { message: "Delivery address is required for delivery orders" });
export const productSchema = z.object({
  name: z.string().trim().min(2).max(160), category: z.string().min(1).max(40),
  condition: z.enum(["Brand New", "UK Grade A", "UK Grade B", "UK Grade C"]),
  storage: z.string().max(60).optional().default(""), priceNgn: z.number().int().min(0).max(100_000_000),
  description: z.string().max(2000).optional().default(""), imageUrl: z.string().url().max(500).optional().or(z.literal("")),
  isSample: z.boolean().default(true),
});
export function parseError(e: unknown): Response {
  if (e instanceof z.ZodError)
    return Response.json({ error: e.issues[0]?.message || "Invalid input" }, { status: 400 });
  return Response.json({ error: "Invalid request" }, { status: 400 });
}
