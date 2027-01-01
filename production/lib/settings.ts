import type { Pool } from "pg";
export interface BusinessSettings {
  whatsappNumber: string; businessAddress: string; openingHours: string;
  deliveryFees: Record<string, number>; warrantyInfo: string;
  bank: { bankName: string; accountName: string; accountNumber: string } | null;
}
export const DEFAULT_SETTINGS: BusinessSettings = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2347067500343",
  businessAddress: "Eke Awka, Amawbia, Anambra State",
  openingHours: "Mon–Sat 6am–6pm, Sunday closed",
  deliveryFees: { pickup: 0, awka: 2000, anambra: 3500, nationwide: 5000 },
  warrantyInfo: "UK-used devices are tested and graded (A/B/C) with condition disclosed before payment. No cash refund after payment — faulty items are repaired or exchanged under the store policy; confirm warranty period for your exact device on WhatsApp.",
  bank: null,
};
/** DB settings override defaults; env BANK_* is a fallback. Bank is null until owner sets it — never invented. */
export async function getSettings(db: Pool | null): Promise<BusinessSettings> {
  const s: BusinessSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  if (process.env.BANK_ACCOUNT_NUMBER)
    s.bank = { bankName: process.env.BANK_NAME || "", accountName: process.env.BANK_ACCOUNT_NAME || "",
               accountNumber: process.env.BANK_ACCOUNT_NUMBER };
  if (!db) return s;
  try {
    const { rows } = await db.query("SELECT key,value FROM business_settings");
    const m = Object.fromEntries(rows.map((r: any) => [r.key, r.value]));
    if (m.whatsapp_number) s.whatsappNumber = m.whatsapp_number.replace(/[^0-9]/g, "");
    if (m.business_address) s.businessAddress = m.business_address;
    if (m.opening_hours) s.openingHours = m.opening_hours;
    if (m.warranty_info) s.warrantyInfo = m.warranty_info;
    for (const id of ["pickup", "awka", "anambra", "nationwide"]) {
      const v = Number(m[`delivery_${id}_ngn`]);
      if (Number.isFinite(v) && v >= 0) s.deliveryFees[id] = Math.round(v);
    }
    if (m.bank_account_number)
      s.bank = { bankName: m.bank_name || "", accountName: m.bank_account_name || "",
                 accountNumber: m.bank_account_number };
  } catch { /* table not migrated yet — defaults stand */ }
  return s;
}
export const SETTING_KEYS: Record<string, string> = {
  whatsappNumber: "whatsapp_number", businessAddress: "business_address",
  openingHours: "opening_hours", warrantyInfo: "warranty_info",
  bankName: "bank_name", bankAccountName: "bank_account_name", bankAccountNumber: "bank_account_number",
  deliveryPickupNgn: "delivery_pickup_ngn", deliveryAwkaNgn: "delivery_awka_ngn",
  deliveryAnambraNgn: "delivery_anambra_ngn", deliveryNationwideNgn: "delivery_nationwide_ngn",
};
