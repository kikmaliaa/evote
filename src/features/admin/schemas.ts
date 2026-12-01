import { z } from "zod";
import { slugify } from "@/lib/slug";
import { wibInputToIso } from "@/lib/datetime";

const optionalText = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v));
const optionalUrl = z
  .string()
  .trim()
  // URL https:// atau path aset lokal di /public (mis. /kandidat/alya-putri.svg)
  .refine(
    (v) => v === "" || /^https:\/\/\S+$/.test(v) || /^\/(?!\/)[\w\-./]+$/.test(v),
    "Harus URL https:// atau path lokal /...",
  )
  .transform((v) => (v === "" ? null : v));
const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const int = (min: number, msg: string) =>
  z.coerce.number({ message: "Harus angka" }).int("Harus bilangan bulat").min(min, msg);

export const eventSchema = z
  .object({
    name: z.string().trim().min(3, "Minimal 3 karakter"),
    tagline: optionalText,
    description: optionalText,
    banner_url: optionalUrl,
    location: optionalText,
    start_at: z.string().min(1, "Wajib diisi").transform(wibInputToIso),
    end_at: z.string().min(1, "Wajib diisi").transform(wibInputToIso),
    status: z.enum(["draft", "open", "closed"]),
  })
  .refine((v) => new Date(v.end_at) > new Date(v.start_at), {
    path: ["end_at"],
    message: "Harus setelah waktu mulai",
  });

export const candidateSchema = z
  .object({
    name: z.string().trim().min(2, "Minimal 2 karakter").max(80),
    slug: z.string().trim(),
    number: int(1, "Minimal 1"),
    origin: optionalText,
    category: optionalText,
    photo_url: optionalUrl,
    description: optionalText,
    is_active: checkbox,
  })
  .transform((v) => ({ ...v, slug: slugify(v.slug || v.name) }))
  .refine((v) => v.slug.length > 0, { path: ["slug"], message: "Slug tidak valid" });

export const productSchema = z
  .object({
    type: z.enum(["product", "ballot"]),
    name: z.string().trim().min(2, "Minimal 2 karakter").max(80),
    description: optionalText,
    image_url: optionalUrl,
    price: int(1, "Harga harus lebih dari 0"),
    bonus_votes: int(0, "Tidak boleh negatif"),
    stock: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : Number(v)))
      .refine(
        (v) => v === null || (Number.isInteger(v) && v >= 0),
        "Kosongkan (tak terbatas) atau angka ≥ 0",
      ),
    sort_order: int(0, "Tidak boleh negatif"),
    is_active: checkbox,
  })
  .refine((v) => v.type !== "ballot" || v.bonus_votes > 0, {
    path: ["bonus_votes"],
    message: "Paket ballot wajib memberi vote",
  });

export type FormState = { error?: string; fieldErrors?: Record<string, string> };

export function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0])] ??= i.message;
  return out;
}

/** Terjemahkan error Postgres yang umum menjadi pesan ramah. */
export function friendlyDbError(e: { code?: string; message: string }) {
  if (e.code === "23505") return "Data duplikat: slug sudah dipakai.";
  if (e.code === "23503") return "Data sedang dipakai oleh transaksi. Nonaktifkan saja, jangan dihapus.";
  if (e.code === "42501") return "Akses ditolak (khusus admin).";
  return e.message;
}
