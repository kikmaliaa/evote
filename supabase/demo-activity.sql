-- =============================================================================
-- Aktivitas demo: 10 voter membeli tiket/merch/ballot lalu memberi suara.
-- Semua lewat fungsi resmi (create_order -> mark_order_paid -> cast_vote), jadi
-- pendapatan, saldo wallet, ledger, dan leaderboard tetap konsisten.
-- Jalankan di Supabase SQL Editor SETELAH migration + seed. Aman dijalankan ulang
-- (dilewati jika voter demo sudah ada). Akun: voter01..voter10@evote.demo / Demo123!
-- =============================================================================
do $$
declare
  v_event  uuid := 'e0000000-0000-4000-8000-000000000001';
  v_data   jsonb := '[
    {"name":"Rina Wulandari",     "items":[{"p":"13","q":1}],                 "votes":[["sekar-ayu",30],["alya-putri",20]]},
    {"name":"Budi Santoso",       "items":[{"p":"02","q":1},{"p":"12","q":1}], "votes":[["raka-pratama",25],["bima-saputra",5]]},
    {"name":"Putu Ayu Lestari",   "items":[{"p":"14","q":1}],                 "votes":[["bima-saputra",70],["sekar-ayu",30]]},
    {"name":"Andi Makkasau",      "items":[{"p":"13","q":1}],                 "votes":[["nadia-safitri",45]]},
    {"name":"Siti Nurhaliza",     "items":[{"p":"12","q":2}],                 "votes":[["alya-putri",20]]},
    {"name":"Yoga Pratama",       "items":[{"p":"01","q":1},{"p":"03","q":1}], "votes":[["raka-pratama",13]]},
    {"name":"Dewi Kartika",       "items":[{"p":"14","q":1}],                 "votes":[["sekar-ayu",60],["nadia-safitri",20]]},
    {"name":"Joshua Simanjuntak", "items":[{"p":"13","q":1}],                 "votes":[["daniel-situmorang",50]]},
    {"name":"Fajar Nugraha",      "items":[{"p":"11","q":5},{"p":"04","q":1}], "votes":[["alya-putri",8]]},
    {"name":"Lestari Hutapea",    "items":[{"p":"02","q":1},{"p":"12","q":1}], "votes":[["daniel-situmorang",25],["nadia-safitri",5]]}
  ]';
  v        jsonb;
  vote     jsonb;
  v_items  jsonb;
  v_uid    uuid;
  v_email  text;
  v_order  public.orders;
  v_cand   uuid;
  v_i      int := 0;
  v_at     timestamptz;
begin
  if exists (select 1 from auth.users where email = 'voter01@evote.demo') then
    raise notice 'Aktivitas demo sudah ada, dilewati.';
    return;
  end if;

  for v in select * from jsonb_array_elements(v_data) loop
    v_i   := v_i + 1;
    v_uid := gen_random_uuid();
    v_email := 'voter' || lpad(v_i::text, 2, '0') || '@evote.demo';
    v_at  := now() - make_interval(hours => 70 - v_i * 6);   -- tersebar ~3 hari terakhir

    -- 1) Akun (trigger handle_new_user membuat profile)
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      v_email, extensions.crypt('Demo123!', extensions.gen_salt('bf')), v_at,
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', v->>'name'), v_at, v_at, '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_uid, v_uid::text,
            jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true),
            'email', v_at, v_at, v_at);

    -- 2) Bertindak sebagai user ini (auth.uid() membaca klaim JWT ini)
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_uid, 'role', 'authenticated')::text, true);

    -- 3) Beli lewat create_order (harga diambil dari DB)
    select coalesce(jsonb_agg(jsonb_build_object(
             'product_id', 'b0000000-0000-4000-8000-0000000000' || (it->>'p'),
             'qty', (it->>'q')::int)), '[]'::jsonb)
      into v_items
      from jsonb_array_elements(v->'items') it;
    select * into v_order from public.create_order(v_event, v_items);

    -- 4) Bayar (sama seperti webhook gateway)
    perform public.mark_order_paid(v_order.id, 'DEMO-' || upper(substr(md5(v_uid::text), 1, 8)));

    -- 5) Beri suara (atomic, saldo dicek di cast_vote)
    for vote in select * from jsonb_array_elements(v->'votes') loop
      select id into v_cand from public.candidates where event_id = v_event and slug = vote->>0;
      perform public.cast_vote(v_cand, (vote->>1)::int);
    end loop;

    -- 6) Sebar waktu transaksi agar riwayat terlihat alami
    update public.orders        set created_at = v_at, paid_at = v_at + interval '2 minutes' where id = v_order.id;
    update public.wallet_ledger set created_at = v_at + interval '2 minutes' where user_id = v_uid and reason = 'purchase';
    update public.votes         set created_at = v_at + interval '10 minutes' where user_id = v_uid;
    update public.wallet_ledger set created_at = v_at + interval '10 minutes' where user_id = v_uid and reason = 'vote';
  end loop;

  perform set_config('request.jwt.claims', '', true);
  raise notice 'Aktivitas demo dibuat untuk % voter.', v_i;
end $$;
