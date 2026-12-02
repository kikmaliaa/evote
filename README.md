# SuaraNusa: National Youth Culture Festival 2026

> *Satu Suara untuk Nusantara.* Tema visual budaya tradisional Indonesia (batik kawung, tumpal, gunungan).

Website e-voting untuk event kompetisi. Hak suara (vote credit) **tidak gratis** dan **hanya** didapat dari:

1. **Pembelian produk** (tiket & merchandise). Tiap produk memberi bonus suara: Tiket Nusa +5, Tiket Mahkota +20, Tote Bag Batik Kawung +8, Gelang Tenun Ikat +3.
2. **Pembelian ballot**, yaitu paket khusus suara: Angklung (1 suara, Rp2.000), Kolintang (10, Rp15.000), Sasando (50, Rp60.000), Gamelan (100, Rp100.000).

Setelah pembayaran terverifikasi server, vote masuk ke wallet user. User lalu bisa membagikan vote ke finalis mana pun, dan leaderboard ter-update **real-time**.

> 🔗 **Live demo:** https://evote-woad.vercel.app
> 📦 **Repo:** https://github.com/kikmaliaa/evote

---

## Akun demo

| Role  | Email              | Password    | Catatan                                     |
| ----- | ------------------ | ----------- | ------------------------------------------- |
| Admin | `admin@evote.demo` | `Admin123!` | Menu avatar → **Dashboard Admin**           |
| User  | `user@evote.demo`  | `Demo123!`  | Punya saldo awal 25 suara (dari order PAID) |
| Voter demo | `voter01`…`voter10@evote.demo` | `Demo123!` | Dibuat oleh `demo-activity.sql` |

Bisa juga **daftar akun baru** lewat halaman Daftar.

---

## Fitur

**Publik**
- Landing event: banner, deskripsi, countdown penutupan voting, CTA "Vote Sekarang".
- Daftar kandidat: pencarian (nama/asal/nomor), filter kategori, urutkan berdasarkan nomor atau vote.
- Detail kandidat: profil, jumlah vote live, peringkat, porsi suara, tombol **Bagikan** (Open Graph: foto dan nama muncul saat link dibagikan ke WhatsApp/IG/X).
- **Leaderboard real-time** (Supabase Realtime) dengan bar persentase, tanpa refresh.

**User**
- Daftar/masuk dengan email + password. Login Google opsional.
- **Toko**: tab *Paket Ballot* (harga per vote, badge "Hemat X%" dan ⭐ **Paling Hemat**) dan tab *Tiket & Produk* (label bonus vote, stok).
- Keranjang → Checkout → **Payment gateway (mock)** → halaman status (lunas/pending/gagal), invoice, dan **e-ticket**.
- **Vote Wallet**: saldo, riwayat mutasi (+beli / −vote), riwayat pesanan, riwayat vote.
- **Proses vote**: pilih jumlah (tombol cepat 1/5/10/25/Semua) → konfirmasi → sukses. Atomic di database.

**Admin**
- Ringkasan: total pendapatan, order lunas/pending, vote masuk, jumlah voter, leaderboard live, transaksi terbaru.
- **Buka/tutup voting** sekali klik. Voting juga **otomatis terkunci** setelah deadline.
- CRUD event, kandidat, produk, dan paket ballot (aktif/nonaktif, hapus aman).
- Daftar transaksi dengan filter status dan pencarian kode order.

**UX**: mobile-first (bottom tab bar), mode gelap, toast di setiap aksi, skeleton loading, empty state, dan error state di semua halaman. Aksesibel: label, focus ring, `aria-*`, skip link.

---

## Tech stack

| Layer      | Teknologi                                                               |
| ---------- | ----------------------------------------------------------------------- |
| Frontend   | Next.js 15 (App Router, Server Components, Server Actions), TypeScript strict |
| UI         | Tailwind CSS v4 + design tokens tema budaya (marun/emas/krem, Cinzel + Poppins), komponen gaya shadcn/ui (Radix UI + CVA), lucide-react, sonner |
| Backend/DB | Supabase: Postgres, Auth, Realtime, Row Level Security, RPC (PL/pgSQL)   |
| Validasi   | zod (client dan server)                                                 |
| Pembayaran | Interface `PaymentProvider`: **Mock gateway** (aktif) + adapter Midtrans Snap Sandbox |
| Hosting    | Vercel (free tier) + Supabase (free tier)                               |

---

## ERD

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1"
    events ||--o{ candidates : has
    events ||--o{ products : sells
    auth_users ||--o{ orders : places
    events ||--o{ orders : for
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "snapshot"
    auth_users ||--o{ vote_wallets : owns
    events ||--o{ vote_wallets : "per event"
    auth_users ||--o{ votes : casts
    candidates ||--o{ votes : receives
    auth_users ||--o{ wallet_ledger : "mutasi saldo"
    orders |o--o{ wallet_ledger : "kredit (+)"
    votes |o--o{ wallet_ledger : "debit (-)"

    profiles { uuid id PK; text full_name; enum role "user|admin" }
    events { uuid id PK; text slug; timestamptz start_at; timestamptz end_at; enum status "draft|open|closed" }
    candidates { uuid id PK; uuid event_id FK; int number; text name; text origin; bigint vote_count }
    products { uuid id PK; uuid event_id FK; enum type "product|ballot"; int price; int bonus_votes; int stock }
    orders { uuid id PK; text code; uuid user_id FK; int total; int total_votes; enum status "pending|paid|failed|expired"; text payment_ref }
    order_items { uuid id PK; uuid order_id FK; uuid product_id FK; int unit_price; int qty; int votes_granted }
    vote_wallets { uuid user_id PK; uuid event_id PK; int balance "CHECK >= 0" }
    votes { uuid id PK; uuid user_id FK; uuid candidate_id FK; int amount "CHECK > 0" }
    wallet_ledger { uuid id PK; uuid user_id FK; int delta; enum reason "purchase|vote|adjustment" }
```

---

## Aturan bisnis dan keamanan

| Aturan | Implementasi |
| ------ | ------------ |
| Vote credit **hanya** bertambah dari transaksi PAID yang diverifikasi server | RPC `mark_order_paid()` hanya bisa dieksekusi `service_role`. Dipanggil dari webhook setelah signature (HMAC/SHA512) valid |
| Pesanan tidak menggantung | Batas bayar **60 menit** → otomatis *kedaluwarsa* (`expire_stale_orders`, lazy tanpa cron); pembeli bisa **membatalkan** pesanan pending miliknya (`cancel_my_order`); pesanan basi ditolak `mark_order_paid` |
| Webhook **idempotent** | Row lock `FOR UPDATE` pada order dan unique index `wallet_ledger(order_id) WHERE reason='purchase'` |
| Kurangi saldo + tambah skor **atomic**, cegah race condition | RPC `cast_vote()`: lock wallet → validasi → update wallet + candidate + insert vote + ledger dalam 1 transaksi |
| Validasi vote > 0, ≤ saldo, event aktif | Di UI (UX) **dan** di `cast_vote()` (mengikat). Juga `CHECK (balance >= 0)` |
| Harga disimpan di DB, bukan di client | Keranjang hanya berisi `product_id + qty`. RPC `create_order()` mengambil harga dan bonus dari DB |
| RLS: user hanya bisa membaca wallet/transaksinya sendiri | Policy `user_id = auth.uid() or is_admin()`. Tidak ada privilege INSERT/UPDATE untuk user di tabel finansial |
| Hanya admin yang bisa CRUD master data | Policy `is_admin()` + pengecekan di server action |
| Tambahan | User tidak bisa menaikkan role sendiri (trigger). `vote_count` tidak bisa diubah manual, bahkan oleh admin. Proteksi open-redirect pada login. Error webhook tidak membocorkan konfigurasi |

---

## Struktur folder (feature-based)

```
src/
├─ app/
│  ├─ (site)/            # halaman publik & user: /, /kandidat, /leaderboard, /toko, /keranjang, /pembayaran, /wallet
│  ├─ (auth)/            # /login, /register
│  ├─ admin/             # dashboard admin
│  ├─ api/payments/webhook/route.ts
│  └─ auth/callback/route.ts
├─ features/
│  ├─ auth/  events/  candidates/  shop/  checkout/  payments/  orders/  wallet/  voting/  admin/
│  │   └─ (queries.ts, actions.ts, schemas.ts, utils.ts, components/)
├─ components/  (ui/ = komponen dasar, layout/ = header/nav/footer)
├─ lib/         (supabase clients, env, format, utils)
└─ middleware.ts
supabase/
├─ migrations/   # 1) skema + RLS + RPC, 2) grants
├─ seed.sql      # 1 event, 6 kandidat, 2 produk, 3 ballot, admin + user demo
└─ tests/        # tes aturan bisnis di Postgres lokal
```

---

## Menjalankan secara lokal

**Prasyarat:** Node.js 20+ dan project Supabase (gratis).

1. **Siapkan database.** Di *Supabase → SQL Editor*, jalankan berurutan:
   1. `supabase/migrations/20261201000000_init.sql`
   2. `supabase/migrations/20261201000001_grants.sql`
   3. `supabase/migrations/20261202000000_order_lifecycle.sql`
   4. `supabase/seed.sql`
   5. *(opsional)* `supabase/demo-activity.sql`: 10 voter demo yang membeli & memberi suara lewat alur resmi

   > Database lama (sebelum tema SuaraNusa)? Cukup jalankan `supabase/update-tema-suaranusa.sql`.
2. **Atur auth.** Matikan *Authentication → Providers → Email → Confirm email* supaya user baru bisa langsung login.
3. **Isi env.** Salin `.env.example` ke `.env.local`, lalu isi nilainya (lihat tabel di bawah).
4. **Jalankan:**
   ```bash
   npm install
   npm run dev
   ```
   Lalu buka http://localhost:3000.

### Environment variables

| Nama | Wajib | Keterangan |
| ---- | ----- | ---------- |
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | ✅ | Key publik `sb_publishable_…` (atau anon key lama via `NEXT_PUBLIC_SUPABASE_ANON_KEY`) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | 🔒 **Rahasia**. Secret key `sb_secret_…`, hanya dipakai server untuk webhook pembayaran |
| `MOCK_PAYMENT_SECRET` | ✅ | 🔒 String acak ≥ 32 karakter untuk tanda tangan HMAC mock gateway |
| `PAYMENT_PROVIDER` | – | `mock` (default) atau `midtrans` |
| `NEXT_PUBLIC_EVENT_SLUG` | – | Default `nusantara-youth-awards-2026` |
| `NEXT_PUBLIC_SITE_URL` | – | Otomatis di Vercel. Isi manual jika memakai domain custom |
| `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH` | – | `true` untuk menampilkan tombol login Google |
| `MIDTRANS_SERVER_KEY` | – | Hanya jika `PAYMENT_PROVIDER=midtrans` |

---

## Deploy (Vercel + Supabase)

1. Push repo ke GitHub.
2. Di https://vercel.com, login dengan GitHub → **Add New → Project** → import `evote` → framework otomatis terdeteksi Next.js.
3. Isi **Environment Variables** sesuai tabel di atas (minimal 4 yang wajib), lalu klik **Deploy**.
4. Setelah dapat domain (mis. `https://evote-xxx.vercel.app`), buka **Supabase → Authentication → URL Configuration**:
   - **Site URL**: domain Vercel
   - **Redirect URLs**: `https://evote-xxx.vercel.app/**`
5. Selesai. Setiap `git push` ke `main` otomatis memicu deploy ulang.

---

## Alur testing pembayaran (mock gateway)

1. Login sebagai `user@evote.demo` (atau daftar akun baru).
2. Buka **Toko** → klik **Beli** pada *Paket Sasando* (50 suara).
3. Di keranjang, klik **Checkout & Bayar**. Kamu diarahkan ke halaman **Pembayaran (Simulasi)**.
4. Klik **Bayar Sukses**. "Gateway" mengirim notifikasi bertanda tangan HMAC, server memverifikasinya, lalu memanggil `mark_order_paid()`.
5. Halaman status menampilkan **Pembayaran berhasil**, dan saldo di header bertambah **+50**.
6. Klik **Vote sekarang** → pilih kandidat → **Vote** → isi jumlah → konfirmasi.
7. Buka **Leaderboard** di tab/HP lain: angka berubah tanpa refresh.
8. Coba **Simulasikan Gagal**: status menjadi gagal dan saldo **tidak** bertambah.
9. Coba beli **Tiket Nusa**: bonus suara masuk, dan **e-ticket** muncul di halaman status.

> Ganti ke Midtrans Sandbox: set `PAYMENT_PROVIDER=midtrans` dan `MIDTRANS_SERVER_KEY`, lalu atur *Payment Notification URL* di dashboard Midtrans ke `https://<domain>/api/payments/webhook`. Halaman lain tidak perlu diubah.

---

## Pengujian

```bash
npm run typecheck   # TypeScript strict
npm run lint        # ESLint
npm test            # 26 tes: verifikasi signature gateway + validasi form admin
npm run db:test     # 33 tes aturan bisnis di Postgres lokal (butuh Postgres 15+)
```

`db:test` mencakup: RLS (tidak bisa mengubah saldo/role/harga), harga dihitung di DB, webhook idempotent, validasi vote, **race condition** (20 vote paralel dengan saldo untuk 10 → tepat 10 sukses, saldo tidak pernah minus), dan kunci setelah deadline.

Juga sudah diuji end-to-end di Supabase asli: login → vote → leaderboard tab lain ter-update tanpa refresh, ditambah upaya manipulasi langsung ke API (ubah saldo, tandai lunas sendiri, suntik vote, ubah harga, naikkan role). Semuanya ditolak.

## Acceptance criteria

- [x] User baru bisa daftar → beli ballot → bayar (mock) → saldo bertambah
- [x] User bisa beli produk dan otomatis menerima bonus vote sesuai produk
- [x] User tidak bisa vote tanpa saldo / melebihi saldo / setelah deadline
- [x] Leaderboard ter-update tanpa refresh
- [x] Admin bisa menambah kandidat & paket, dan melihat transaksi
- [x] Bisa diakses publik dari HP & laptop
