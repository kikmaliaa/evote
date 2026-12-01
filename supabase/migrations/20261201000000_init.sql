-- =============================================================================
-- E-Voting: skema awal
-- Prinsip:
--   * Harga & bonus vote hanya hidup di DB. Client hanya mengirim product_id + qty.
--   * Saldo vote hanya berubah lewat fungsi SECURITY DEFINER di bawah:
--       - mark_order_paid()  -> hanya service_role (dipanggil webhook server)
--       - cast_vote()        -> user login, atomic + row lock
--   * RLS aktif di semua tabel. Tidak ada policy INSERT/UPDATE untuk user biasa
--     di tabel finansial (orders, wallets, ledger, votes).
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role     as enum ('user', 'admin');
create type public.event_status  as enum ('draft', 'open', 'closed');
create type public.product_type  as enum ('product', 'ballot');
create type public.order_status  as enum ('pending', 'paid', 'failed', 'expired');
create type public.ledger_reason as enum ('purchase', 'vote', 'adjustment');

-- ---------------------------------------------------------------------------
-- Helper: updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- profiles (1:1 dengan auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null default '',
  role       public.user_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- is_admin() dipakai di policy. SECURITY DEFINER supaya tidak rekursif ke RLS profiles.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Auto-buat profile saat user daftar (email/password maupun Google).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Cegah user biasa menaikkan role dirinya sendiri.
-- Sengaja BUKAN security definer: current_user harus tetap role pemanggil.
create or replace function public.guard_profile_role()
returns trigger language plpgsql set search_path = public
as $$
begin
  -- Hanya request dari API (role anon/authenticated) yang dibatasi.
  -- SQL Editor / service_role / migration tetap boleh.
  if new.role is distinct from old.role
     and current_user in ('anon', 'authenticated')
     and not public.is_admin() then
    raise exception 'Tidak diizinkan mengubah role' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger trg_profiles_guard_role before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------------------------------------------------------------------------
-- events
-- ---------------------------------------------------------------------------
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name        text not null,
  tagline     text,
  description text,
  banner_url  text,
  location    text,
  start_at    timestamptz not null,
  end_at      timestamptz not null,
  status      public.event_status not null default 'draft',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint events_time_range check (end_at > start_at)
);
create trigger trg_events_updated before update on public.events
  for each row execute function public.set_updated_at();

-- Satu sumber kebenaran untuk "voting sedang dibuka?"
create or replace function public.is_event_voting_open(p_event_id uuid)
returns boolean language sql stable
as $$
  select exists (
    select 1 from public.events
    where id = p_event_id and status = 'open' and now() >= start_at and now() < end_at
  );
$$;

-- ---------------------------------------------------------------------------
-- candidates
-- ---------------------------------------------------------------------------
create table public.candidates (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events (id) on delete cascade,
  slug        text not null check (slug ~ '^[a-z0-9-]+$'),
  number      int not null default 0,          -- nomor urut peserta
  name        text not null,
  origin      text,                             -- asal / tim / sekolah
  category    text,                             -- untuk filter
  photo_url   text,
  description text,
  vote_count  bigint not null default 0 check (vote_count >= 0),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (event_id, slug)
);
create index candidates_event_idx on public.candidates (event_id, vote_count desc);
create trigger trg_candidates_updated before update on public.candidates
  for each row execute function public.set_updated_at();

-- vote_count hanya boleh diubah oleh cast_vote() (yang men-set flag ini).
create or replace function public.guard_candidate_vote_count()
returns trigger language plpgsql
as $$
begin
  if coalesce(current_setting('app.allow_vote_count', true), '') = 'on' then
    return new;
  end if;
  -- Abaikan diam-diam: admin pun tidak bisa "inject" suara lewat insert/update biasa.
  if tg_op = 'INSERT' then
    new.vote_count := 0;
  elsif new.vote_count is distinct from old.vote_count then
    new.vote_count := old.vote_count;
  end if;
  return new;
end $$;
create trigger trg_candidates_guard_votes before insert or update on public.candidates
  for each row execute function public.guard_candidate_vote_count();

-- ---------------------------------------------------------------------------
-- products (type = product | ballot)
-- ---------------------------------------------------------------------------
create table public.products (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events (id) on delete cascade,
  type        public.product_type not null,
  name        text not null,
  description text,
  image_url   text,
  price       int not null check (price > 0),          -- Rupiah, integer
  bonus_votes int not null check (bonus_votes >= 0),
  stock       int check (stock is null or stock >= 0), -- null = tak terbatas
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- ballot tanpa vote tidak masuk akal
  constraint products_ballot_has_votes check (type <> 'ballot' or bonus_votes > 0)
);
create index products_event_idx on public.products (event_id, type, sort_order);
create trigger trg_products_updated before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- orders & order_items
-- ---------------------------------------------------------------------------
create table public.orders (
  id               uuid primary key default gen_random_uuid(),
  code             text not null unique,                 -- dipakai sebagai order_id di gateway
  user_id          uuid not null references auth.users (id) on delete cascade,
  event_id         uuid not null references public.events (id) on delete restrict,
  total            int not null check (total > 0),
  total_votes      int not null default 0 check (total_votes >= 0),
  status           public.order_status not null default 'pending',
  payment_provider text not null default 'mock',
  payment_ref      text,                                  -- transaction_id dari gateway
  paid_at          timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders (id) on delete cascade,
  product_id    uuid not null references public.products (id) on delete restrict,
  product_name  text not null,                -- snapshot
  product_type  public.product_type not null, -- snapshot
  unit_price    int not null check (unit_price > 0),
  qty           int not null check (qty between 1 and 100),
  votes_granted int not null check (votes_granted >= 0)  -- total vote untuk baris ini
);
create index order_items_order_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- vote_wallets, wallet_ledger, votes
-- ---------------------------------------------------------------------------
create table public.vote_wallets (
  user_id    uuid not null references auth.users (id) on delete cascade,
  event_id   uuid not null references public.events (id) on delete cascade,
  balance    int not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

create table public.votes (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  event_id     uuid not null references public.events (id) on delete cascade,
  candidate_id uuid not null references public.candidates (id) on delete cascade,
  amount       int not null check (amount > 0),
  created_at   timestamptz not null default now()
);
create index votes_user_idx on public.votes (user_id, created_at desc);
create index votes_candidate_idx on public.votes (candidate_id);

-- Buku besar saldo: setiap perubahan saldo tercatat (audit + riwayat di Wallet).
create table public.wallet_ledger (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  event_id   uuid not null references public.events (id) on delete cascade,
  delta      int not null check (delta <> 0),
  reason     public.ledger_reason not null,
  order_id   uuid references public.orders (id) on delete set null,
  vote_id    uuid references public.votes (id) on delete set null,
  note       text,
  created_at timestamptz not null default now()
);
create index wallet_ledger_user_idx on public.wallet_ledger (user_id, created_at desc);
-- Guard idempotensi level DB: satu order hanya boleh dikreditkan sekali.
create unique index wallet_ledger_one_credit_per_order
  on public.wallet_ledger (order_id) where reason = 'purchase';

-- =============================================================================
-- RPC
-- =============================================================================

-- create_order: user mengirim [{product_id, qty}], harga diambil dari DB.
create or replace function public.create_order(p_event_id uuid, p_items jsonb)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_order public.orders;
  v_item  jsonb;
  v_prod  public.products;
  v_qty   int;
  v_total int := 0;
  v_votes int := 0;
begin
  if v_uid is null then
    raise exception 'Silakan login terlebih dahulu' using errcode = '28000';
  end if;
  if not public.is_event_voting_open(p_event_id) then
    raise exception 'Periode voting sudah ditutup' using errcode = 'P0001';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang kosong' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) > 20 then
    raise exception 'Terlalu banyak item' using errcode = '22023';
  end if;

  insert into public.orders (code, user_id, event_id, total)
  values (
    'EV-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' ||
      upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
    v_uid, p_event_id, 1   -- total sementara, di-update di bawah
  )
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'qty')::int;
    if v_qty is null or v_qty < 1 or v_qty > 100 then
      raise exception 'Jumlah item tidak valid' using errcode = '22023';
    end if;

    select * into v_prod from public.products
    where id = (v_item ->> 'product_id')::uuid
      and event_id = p_event_id
      and is_active
    for update;

    if not found then
      raise exception 'Produk tidak ditemukan / tidak aktif' using errcode = '22023';
    end if;
    if v_prod.stock is not null and v_prod.stock < v_qty then
      raise exception 'Stok % tidak cukup', v_prod.name using errcode = 'P0001';
    end if;

    insert into public.order_items
      (order_id, product_id, product_name, product_type, unit_price, qty, votes_granted)
    values
      (v_order.id, v_prod.id, v_prod.name, v_prod.type, v_prod.price, v_qty, v_prod.bonus_votes * v_qty);

    v_total := v_total + v_prod.price * v_qty;
    v_votes := v_votes + v_prod.bonus_votes * v_qty;
  end loop;

  update public.orders set total = v_total, total_votes = v_votes
  where id = v_order.id
  returning * into v_order;

  return v_order;
end $$;

-- mark_order_paid: HANYA service_role (webhook server). Idempotent.
-- Return: true jika kali ini benar-benar mengkreditkan saldo, false jika sudah pernah.
create or replace function public.mark_order_paid(p_order_id uuid, p_payment_ref text default null)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.orders;
begin
  -- Kunci baris order: dua webhook bersamaan akan antre di sini.
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_order.status = 'paid' then
    return false;  -- sudah diproses, jangan kreditkan lagi
  end if;
  if v_order.status <> 'pending' then
    raise exception 'Order berstatus % tidak bisa dibayar', v_order.status using errcode = 'P0001';
  end if;

  update public.orders
     set status = 'paid', paid_at = now(), payment_ref = coalesce(p_payment_ref, payment_ref)
   where id = v_order.id;

  -- Kurangi stok produk fisik (jika dibatasi)
  update public.products p
     set stock = p.stock - oi.qty
    from public.order_items oi
   where oi.order_id = v_order.id and oi.product_id = p.id and p.stock is not null;

  if v_order.total_votes > 0 then
    insert into public.vote_wallets (user_id, event_id, balance)
    values (v_order.user_id, v_order.event_id, v_order.total_votes)
    on conflict (user_id, event_id)
    do update set balance = public.vote_wallets.balance + excluded.balance, updated_at = now();

    insert into public.wallet_ledger (user_id, event_id, delta, reason, order_id, note)
    values (v_order.user_id, v_order.event_id, v_order.total_votes, 'purchase', v_order.id,
            'Pembelian ' || v_order.code);
  end if;

  return true;
end $$;

-- mark_order_failed: HANYA service_role.
create or replace function public.mark_order_failed(
  p_order_id uuid,
  p_status public.order_status default 'failed'
)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if p_status not in ('failed', 'expired') then
    raise exception 'Status tidak valid' using errcode = '22023';
  end if;
  update public.orders set status = p_status
  where id = p_order_id and status = 'pending';  -- order paid tidak bisa di-"gagal"-kan
end $$;

-- cast_vote: atomic. Lock wallet -> validasi -> kurangi saldo -> tambah skor -> catat.
create or replace function public.cast_vote(p_candidate_id uuid, p_amount int)
returns table (vote_id uuid, new_balance int, candidate_vote_count bigint)
language plpgsql security definer set search_path = public
as $$
declare
  v_uid       uuid := auth.uid();
  v_candidate public.candidates;
  v_wallet    public.vote_wallets;
  v_vote_id   uuid;
  v_count     bigint;
begin
  if v_uid is null then
    raise exception 'Silakan login terlebih dahulu' using errcode = '28000';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'Jumlah vote harus lebih dari 0' using errcode = '22023';
  end if;
  if p_amount > 100000 then
    raise exception 'Jumlah vote terlalu besar' using errcode = '22023';
  end if;

  select * into v_candidate from public.candidates where id = p_candidate_id and is_active;
  if not found then
    raise exception 'Kandidat tidak ditemukan' using errcode = 'P0002';
  end if;

  if not public.is_event_voting_open(v_candidate.event_id) then
    raise exception 'Periode voting sudah ditutup' using errcode = 'P0001';
  end if;

  -- FOR UPDATE: request vote paralel dari user yang sama akan antre di sini,
  -- sehingga saldo tidak bisa dipakai dua kali.
  select * into v_wallet from public.vote_wallets
  where user_id = v_uid and event_id = v_candidate.event_id
  for update;

  if not found or v_wallet.balance < p_amount then
    raise exception 'Saldo vote tidak cukup (saldo: %)', coalesce(v_wallet.balance, 0)
      using errcode = 'P0001';
  end if;

  update public.vote_wallets
     set balance = balance - p_amount, updated_at = now()
   where user_id = v_uid and event_id = v_candidate.event_id;

  perform set_config('app.allow_vote_count', 'on', true);  -- berlaku di transaksi ini saja
  update public.candidates
     set vote_count = vote_count + p_amount
   where id = v_candidate.id
  returning vote_count into v_count;
  perform set_config('app.allow_vote_count', 'off', true);

  insert into public.votes (user_id, event_id, candidate_id, amount)
  values (v_uid, v_candidate.event_id, v_candidate.id, p_amount)
  returning id into v_vote_id;

  insert into public.wallet_ledger (user_id, event_id, delta, reason, vote_id, note)
  values (v_uid, v_candidate.event_id, -p_amount, 'vote', v_vote_id, 'Vote untuk ' || v_candidate.name);

  return query select v_vote_id, v_wallet.balance - p_amount, v_count;
end $$;

-- Ringkasan untuk admin dashboard
create or replace function public.admin_event_stats(p_event_id uuid)
returns table (revenue bigint, paid_orders bigint, pending_orders bigint, votes_cast bigint, voters bigint)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Khusus admin' using errcode = '42501';
  end if;
  return query
  select
    coalesce((select sum(total) from orders where event_id = p_event_id and status = 'paid'), 0)::bigint,
    (select count(*) from orders where event_id = p_event_id and status = 'paid'),
    (select count(*) from orders where event_id = p_event_id and status = 'pending'),
    coalesce((select sum(amount) from votes where event_id = p_event_id), 0)::bigint,
    (select count(distinct user_id) from votes where event_id = p_event_id);
end $$;

-- ---------------------------------------------------------------------------
-- Hak eksekusi fungsi
-- ---------------------------------------------------------------------------
revoke execute on function public.mark_order_paid(uuid, text)                   from public, anon, authenticated;
revoke execute on function public.mark_order_failed(uuid, public.order_status)  from public, anon, authenticated;
revoke execute on function public.create_order(uuid, jsonb)                     from public, anon;
revoke execute on function public.cast_vote(uuid, int)                          from public, anon;
revoke execute on function public.admin_event_stats(uuid)                       from public, anon;
grant  execute on function public.mark_order_paid(uuid, text)                   to service_role;
grant  execute on function public.mark_order_failed(uuid, public.order_status)  to service_role;
grant  execute on function public.create_order(uuid, jsonb)                     to authenticated;
grant  execute on function public.cast_vote(uuid, int)                          to authenticated;
grant  execute on function public.admin_event_stats(uuid)                       to authenticated;

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles      enable row level security;
alter table public.events        enable row level security;
alter table public.candidates    enable row level security;
alter table public.products      enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.vote_wallets  enable row level security;
alter table public.wallet_ledger enable row level security;
alter table public.votes         enable row level security;

-- profiles
create policy "profiles: baca milik sendiri / admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles: ubah milik sendiri" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin kelola" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- master data: publik baca (kecuali draft/nonaktif), admin CRUD
create policy "events: publik baca" on public.events
  for select using (status <> 'draft' or public.is_admin());
create policy "events: admin kelola" on public.events
  for all using (public.is_admin()) with check (public.is_admin());

create policy "candidates: publik baca" on public.candidates
  for select using (is_active or public.is_admin());
create policy "candidates: admin kelola" on public.candidates
  for all using (public.is_admin()) with check (public.is_admin());

create policy "products: publik baca" on public.products
  for select using (is_active or public.is_admin());
create policy "products: admin kelola" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- data finansial: read-only milik sendiri (tulis hanya via RPC)
create policy "orders: baca milik sendiri / admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());

create policy "order_items: baca milik sendiri / admin" on public.order_items
  for select using (
    exists (select 1 from public.orders o
            where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
  );

create policy "wallets: baca milik sendiri / admin" on public.vote_wallets
  for select using (user_id = auth.uid() or public.is_admin());

create policy "ledger: baca milik sendiri / admin" on public.wallet_ledger
  for select using (user_id = auth.uid() or public.is_admin());

create policy "votes: baca milik sendiri / admin" on public.votes
  for select using (user_id = auth.uid() or public.is_admin());

-- =============================================================================
-- Realtime: leaderboard berlangganan perubahan candidates.vote_count
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.candidates;
  end if;
end $$;
