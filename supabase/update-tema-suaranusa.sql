-- =============================================================================
-- Update data untuk tema SuaraNusa: National Youth Culture Festival 2026
-- Untuk database yang SUDAH di-seed. Aman dijalankan berulang (idempotent).
-- - Produk lama diganti nama/harga/suara berdasarkan ID tetap (stok yang sudah
--   berkurang karena penjualan TIDAK di-reset).
-- - Riwayat transaksi lama tidak berubah (order_items menyimpan snapshot nama & harga).
-- - Slug event TIDAK diubah, jadi env NEXT_PUBLIC_EVENT_SLUG tetap valid.
-- =============================================================================

update public.events
set name        = 'National Youth Culture Festival 2026',
    tagline     = 'Satu suara untuk Nusantara. Dukung delegasi budaya favoritmu dari Sabang sampai Merauke.',
    description = 'National Youth Culture Festival adalah festival budaya pemuda Indonesia. Delegasi budaya terbaik '
               || 'dari seluruh Nusantara bersaing memperebutkan gelar Delegasi Favorit. Suara diperoleh dari pembelian '
               || 'tiket, merchandise, atau paket ballot, dan setiap pembelian ikut melestarikan budaya Indonesia.'
where id = 'e0000000-0000-4000-8000-000000000001';

insert into public.products (id, event_id, type, name, description, price, bonus_votes, stock, sort_order) values
  ('b0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'product',
   'Tiket Nusa', 'Tiket reguler festival.', 50000, 5, 500, 1),
  ('b0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000001', 'product',
   'Tiket Mahkota', 'VIP, kursi depan & goodie bag.', 150000, 20, 100, 2),
  ('b0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000001', 'product',
   'Tote Bag Batik Kawung', 'Merchandise resmi festival.', 75000, 8, 200, 3),
  ('b0000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000001', 'product',
   'Gelang Tenun Ikat', 'Kerajinan tangan NTT.', 35000, 3, 300, 4),
  ('b0000000-0000-4000-8000-000000000011', 'e0000000-0000-4000-8000-000000000001', 'ballot',
   'Paket Angklung', 'Dukungan cepat.', 2000, 1, null, 1),
  ('b0000000-0000-4000-8000-000000000012', 'e0000000-0000-4000-8000-000000000001', 'ballot',
   'Paket Kolintang', 'Untuk pendukung setia.', 15000, 10, null, 2),
  ('b0000000-0000-4000-8000-000000000013', 'e0000000-0000-4000-8000-000000000001', 'ballot',
   'Paket Sasando', 'Pilihan favorit para pendukung.', 60000, 50, null, 3),
  ('b0000000-0000-4000-8000-000000000014', 'e0000000-0000-4000-8000-000000000001', 'ballot',
   'Paket Gamelan', 'Dukungan maksimal untuk delegasi.', 100000, 100, null, 4)
on conflict (id) do update
set type        = excluded.type,
    name        = excluded.name,
    description = excluded.description,
    price       = excluded.price,
    bonus_votes = excluded.bonus_votes,
    sort_order  = excluded.sort_order,
    is_active   = true;

-- Foto kandidat busana adat (nama kandidat tidak diubah).
-- Foto: public/kandidat/<slug>.jpg; Daniel memakai ilustrasi SVG sampai fotonya tersedia.
update public.candidates c
set photo_url = case c.slug
    when 'daniel-situmorang' then '/kandidat/daniel-situmorang.svg'
    else '/kandidat/' || c.slug || '.jpg'
  end
where c.event_id = 'e0000000-0000-4000-8000-000000000001'
  and c.slug in ('alya-putri', 'raka-pratama', 'nadia-safitri', 'bima-saputra', 'sekar-ayu', 'daniel-situmorang');
