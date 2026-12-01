# E-Vote: Nusantara Youth Awards

Website e-voting yang hak suaranya (vote credit) **hanya** didapat dari **pembelian produk** (tiket) atau **pembelian ballot** (paket vote).

> README lengkap (ERD, deploy, akun demo, alur testing pembayaran) disusun di Tahap 6.

## Stack
Next.js 15 (App Router) · TypeScript strict · Tailwind CSS v4 · shadcn/ui · Supabase (Postgres, Auth, Realtime, RLS) · Vercel

## Setup lokal (Tahap 1)

1. **Buat project Supabase** (gratis) di https://supabase.com, region Singapore.
2. **Jalankan SQL** di *Supabase Dashboard → SQL Editor*, berurutan:
   1. `supabase/migrations/20261201000000_init.sql`
   2. `supabase/seed.sql`
3. **Env**: salin `.env.example` ke `.env.local`, lalu isi dari *Project Settings → API*.
4. Jalankan:
   ```bash
   npm install
   npm run dev
   ```
   Buka http://localhost:3000. Halaman cek setup akan menampilkan 6 kandidat dan 5 produk.

## Akun demo
| Role  | Email              | Password  | Catatan                         |
|-------|--------------------|-----------|---------------------------------|
| Admin | admin@evote.demo   | Admin123! | akses dashboard admin           |
| User  | user@evote.demo    | Demo123!  | saldo awal 25 vote (order PAID) |

## Desain keamanan (ringkas)
- Harga & bonus vote disimpan di DB. Client hanya mengirim `product_id + qty` ke RPC `create_order`.
- Saldo **hanya** bertambah lewat `mark_order_paid()`, yang hanya bisa dieksekusi `service_role` (webhook server). Fungsi ini **idempotent**: dijaga row lock dan unique index ledger per order.
- `cast_vote()` bersifat atomic: kunci baris wallet (`FOR UPDATE`) → validasi (jumlah > 0, ≤ saldo, event aktif) → kurangi saldo → tambah skor → catat ke `votes` + `wallet_ledger`.
- RLS di semua tabel: data finansial read-only milik sendiri, master data hanya bisa di-CRUD admin.
- `vote_count` kandidat tidak bisa diubah manual, bahkan oleh admin (dijaga trigger).

## Tes database
Menguji migration, seed, dan 25 aturan bisnis/keamanan (termasuk race condition 20 vote paralel) di Postgres lokal:
```bash
npm run db:test
```
