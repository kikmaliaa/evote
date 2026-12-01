-- =============================================================================
-- Seed data demo. Jalankan SETELAH migration.
--   Admin : admin@evote.demo / Admin123!
--   User  : user@evote.demo  / Demo123!   (sudah punya saldo 25 vote dari order PAID)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Akun demo (auth.users + auth.identities supaya bisa login email/password)
-- ---------------------------------------------------------------------------
do $$
declare
  v_users jsonb := '[
    {"id":"a0000000-0000-4000-8000-000000000001","email":"admin@evote.demo","password":"Admin123!","name":"Admin E-Vote"},
    {"id":"a0000000-0000-4000-8000-000000000002","email":"user@evote.demo","password":"Demo123!","name":"Demo Voter"}
  ]';
  u jsonb;
begin
  for u in select * from jsonb_array_elements(v_users) loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', (u->>'id')::uuid, 'authenticated', 'authenticated',
      u->>'email', extensions.crypt(u->>'password', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', u->>'name'), now(), now(), '', '', '', ''
    ) on conflict (id) do nothing;

    insert into auth.identities (
      id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), (u->>'id')::uuid, u->>'id',
      jsonb_build_object('sub', u->>'id', 'email', u->>'email', 'email_verified', true),
      'email', now(), now(), now()
    ) on conflict do nothing;
  end loop;
end $$;

-- Trigger handle_new_user sudah membuat profile; jadikan admin.
update public.profiles set role = 'admin' where id = 'a0000000-0000-4000-8000-000000000001';

-- ---------------------------------------------------------------------------
-- Event
-- ---------------------------------------------------------------------------
insert into public.events (id, slug, name, tagline, description, banner_url, location, start_at, end_at, status)
values (
  'e0000000-0000-4000-8000-000000000001',
  'nusantara-youth-awards-2026',  -- slug dipertahankan (dipakai env NEXT_PUBLIC_EVENT_SLUG)
  'National Youth Culture Festival 2026',
  'Satu suara untuk Nusantara. Dukung delegasi budaya favoritmu dari Sabang sampai Merauke.',
  'National Youth Culture Festival adalah festival budaya pemuda Indonesia. Delegasi budaya terbaik '
  || 'dari seluruh Nusantara bersaing memperebutkan gelar Delegasi Favorit. Suara diperoleh dari pembelian '
  || 'tiket, merchandise, atau paket ballot, dan setiap pembelian ikut melestarikan budaya Indonesia.',
  null,
  'Balai Sarbini, Jakarta',
  '2026-11-25 00:00:00+07',
  '2026-12-31 23:59:59+07',
  'open'
) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 6 Kandidat (vote_count selalu mulai dari 0 — dijaga trigger)
-- ---------------------------------------------------------------------------
insert into public.candidates (event_id, slug, number, name, origin, category, photo_url, description) values
  ('e0000000-0000-4000-8000-000000000001', 'alya-putri',     1, 'Alya Putri',     'Bandung, Jawa Barat',        'Vokal',
   'https://i.pravatar.cc/600?img=47', 'Penyanyi pop-jazz yang memadukan musik tradisional Sunda dengan aransemen modern.'),
  ('e0000000-0000-4000-8000-000000000001', 'raka-pratama',   2, 'Raka Pratama',   'Surabaya, Jawa Timur',       'Instrumen',
   'https://i.pravatar.cc/600?img=12', 'Gitaris fingerstyle yang viral lewat cover lagu daerah di media sosial.'),
  ('e0000000-0000-4000-8000-000000000001', 'nadia-safitri',  3, 'Nadia Safitri',  'Makassar, Sulawesi Selatan', 'Tari',
   'https://i.pravatar.cc/600?img=45', 'Penari kontemporer yang mengangkat gerak tari Pakarena ke panggung modern.'),
  ('e0000000-0000-4000-8000-000000000001', 'bima-saputra',   4, 'Bima Saputra',   'Denpasar, Bali',             'Instrumen',
   'https://i.pravatar.cc/600?img=33', 'Pemain gamelan dan produser musik elektronik dengan sentuhan etnik Bali.'),
  ('e0000000-0000-4000-8000-000000000001', 'sekar-ayu',      5, 'Sekar Ayu',      'Yogyakarta, DIY',            'Tari',
   'https://i.pravatar.cc/600?img=44', 'Penari klasik Jawa yang aktif mengajar tari untuk anak-anak di kampungnya.'),
  ('e0000000-0000-4000-8000-000000000001', 'daniel-situmorang', 6, 'Daniel Situmorang', 'Medan, Sumatera Utara', 'Vokal',
   'https://i.pravatar.cc/600?img=59', 'Penyanyi bariton dengan karakter suara khas Batak dan pengalaman paduan suara internasional.')
on conflict (event_id, slug) do nothing;

-- ---------------------------------------------------------------------------
-- 4 Produk (tiket & merchandise, bonus suara) + 4 Paket Ballot
-- ---------------------------------------------------------------------------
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
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Saldo awal user demo: lewat order PAID sungguhan (bukan insert saldo langsung)
-- 1x Tiket Nusa (5 suara) + 2x Paket Kolintang (20 suara) = 25 suara, Rp80.000
-- ---------------------------------------------------------------------------
do $$
declare
  v_order_id uuid := 'c0000000-0000-4000-8000-000000000001';
begin
  if not exists (select 1 from public.orders where id = v_order_id) then
    insert into public.orders (id, code, user_id, event_id, total, total_votes, payment_provider)
    values (v_order_id, 'EV-SEED-0001', 'a0000000-0000-4000-8000-000000000002',
            'e0000000-0000-4000-8000-000000000001', 80000, 25, 'mock');

    insert into public.order_items (order_id, product_id, product_name, product_type, unit_price, qty, votes_granted) values
      (v_order_id, 'b0000000-0000-4000-8000-000000000001', 'Tiket Nusa',      'product', 50000, 1, 5),
      (v_order_id, 'b0000000-0000-4000-8000-000000000012', 'Paket Kolintang', 'ballot',  15000, 2, 20);

    perform public.mark_order_paid(v_order_id, 'SEED-PAYMENT');
  end if;
end $$;
