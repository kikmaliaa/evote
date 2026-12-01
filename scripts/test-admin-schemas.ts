/** Tes validasi form admin (tanpa DB). Jalankan: npm run test:admin */
import { candidateSchema, eventSchema, productSchema } from "../src/features/admin/schemas";
import { isoToWibInput, wibInputToIso } from "../src/lib/datetime";

let failed = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}`); if (!ok) failed++; };
const err = (r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, field: string) =>
  !r.success && !!r.error?.issues.some((i) => i.path[0] === field);

check("WIB 23:59 -> 16:59Z", wibInputToIso("2026-12-31T23:59") === "2026-12-31T16:59:00.000Z");
check("ISO -> input WIB round-trip", isoToWibInput("2026-12-31T16:59:00.000Z") === "2026-12-31T23:59");

const c = candidateSchema.safeParse({ name: "Siti Nurhaliza Ayu", slug: "", number: "7", origin: "", category: "Vokal", photo_url: "", description: "", is_active: "on" });
check("slug otomatis dari nama", c.success && c.data.slug === "siti-nurhaliza-ayu");
check("field kosong -> null", c.success && c.data.origin === null && c.data.photo_url === null);
check("checkbox 'on' -> true", c.success && c.data.is_active === true);
check("checkbox tidak dicentang -> false", (() => { const r = candidateSchema.safeParse({ name: "Ab", slug: "", number: "1", origin: "", category: "", photo_url: "", description: "" }); return r.success && r.data.is_active === false; })());
check("foto http:// ditolak (wajib https)", err(candidateSchema.safeParse({ name: "Ab", slug: "", number: "1", origin: "", category: "", photo_url: "http://x.com/a.jpg", description: "" }), "photo_url"));
check("vote_count dari form diabaikan", c.success && !("vote_count" in c.data));

check("foto path lokal /kandidat/x.svg diterima", candidateSchema.safeParse({ name: "Ab", slug: "", number: "1", origin: "", category: "", photo_url: "/kandidat/alya-putri.svg", description: "" }).success);
check("foto //evil.com ditolak", err(candidateSchema.safeParse({ name: "Ab", slug: "", number: "1", origin: "", category: "", photo_url: "//evil.com/a.svg", description: "" }), "photo_url"));
check("foto javascript: ditolak", err(candidateSchema.safeParse({ name: "Ab", slug: "", number: "1", origin: "", category: "", photo_url: "javascript:alert(1)", description: "" }), "photo_url"));

const base = { type: "ballot", name: "Paket 100", description: "", image_url: "", price: "100000", bonus_votes: "100", stock: "", sort_order: "4" };
const p = productSchema.safeParse(base);
check("produk valid, stok kosong -> null (tak terbatas)", p.success && p.data.stock === null && p.data.price === 100000);
check("harga 0 ditolak", err(productSchema.safeParse({ ...base, price: "0" }), "price"));
check("harga desimal ditolak", err(productSchema.safeParse({ ...base, price: "1500.5" }), "price"));
check("ballot 0 vote ditolak", err(productSchema.safeParse({ ...base, bonus_votes: "0" }), "bonus_votes"));
check("produk (tiket) boleh 0 vote", productSchema.safeParse({ ...base, type: "product", bonus_votes: "0" }).success);
check("stok negatif ditolak", err(productSchema.safeParse({ ...base, stock: "-1" }), "stock"));

const ev = { name: "Event X", tagline: "", description: "", banner_url: "", location: "", start_at: "2026-12-01T10:00", end_at: "2026-12-01T09:00", status: "open" };
check("event: selesai sebelum mulai ditolak", err(eventSchema.safeParse(ev), "end_at"));
check("event: status aneh ditolak", err(eventSchema.safeParse({ ...ev, end_at: "2026-12-31T23:59", status: "hacked" }), "status"));

process.exit(failed ? 1 : 0);
