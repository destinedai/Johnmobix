import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { requireAdmin, isResponse } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
// Image upload validation: admin-only, size cap, MIME allowlist AND magic-byte check
// (extension/Content-Type alone are not trusted). Storage: UPLOAD_DIR on a VPS, or
// replace with Supabase Storage / S3 / Cloudinary adapter for serverless hosts.
const MAGIC: [string, number[]][] = [
  ["image/jpeg", [0xff, 0xd8, 0xff]],
  ["image/png", [0x89, 0x50, 0x4e, 0x47]],
  ["image/webp", [0x52, 0x49, 0x46, 0x46]], // RIFF....WEBP
];
export async function POST(req: Request) {
  const limited = rateLimit(req, "upload", 20); if (limited) return limited;
  const admin = requireAdmin(); if (isResponse(admin)) return admin;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Attach an image file." }, { status: 400 });
  const max = Number(process.env.MAX_UPLOAD_BYTES || 5242880);
  if (file.size === 0 || file.size > max)
    return Response.json({ error: `Image must be under ${Math.round(max / 1048576)}MB.` }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = MAGIC.find(([, magic]) => magic.every((b, i) => bytes[i] === b));
  if (!kind || file.type !== kind[0])
    return Response.json({ error: "Only genuine JPG, PNG or WebP images are allowed." }, { status: 400 });
  if (kind[0] === "image/webp" && bytes.subarray(8, 12).toString() !== "WEBP")
    return Response.json({ error: "Invalid WebP image." }, { status: 400 });
  const dir = process.env.UPLOAD_DIR;
  if (!dir) return Response.json({ error:
    "Image passed validation, but storage is not configured (set UPLOAD_DIR or an object-storage adapter)." },
    { status: 501 });
  const ext = kind[0].split("/")[1].replace("jpeg", "jpg");
  const name = crypto.randomUUID() + "." + ext; // never trust the client filename
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), bytes);
  return Response.json({ ok: true, fileName: name }, { status: 201 });
}
