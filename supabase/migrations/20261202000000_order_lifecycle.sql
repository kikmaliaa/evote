-- =============================================================================
-- Siklus hidup pesanan: batas waktu bayar 60 menit + pembatalan oleh pemilik.
-- Mencegah pesanan "Menunggu pembayaran" menggantung selamanya.
-- Aman dijalankan berulang.
-- =============================================================================

-- Status baru: dibatalkan oleh pembeli
alter type public.order_status add value if not exists 'cancelled';

-- Tandai pesanan pending yang melewati batas waktu bayar (60 menit) sebagai kedaluwarsa.
-- Dipanggil oleh server saat halaman wallet / pembayaran / admin dibuka (lazy expiry),
-- jadi tidak butuh cron. Return: jumlah pesanan yang dikedaluwarsakan.
create or replace function public.expire_stale_orders()
returns integer
language plpgsql security definer set search_path = public
as $$
declare
  v_count integer;
begin
  update public.orders
     set status = 'expired'
   where status = 'pending'
     and created_at < now() - interval '60 minutes';
  get diagnostics v_count = row_count;
  return v_count;
end $$;

-- Pembeli membatalkan pesanannya sendiri (hanya yang masih pending).
create or replace function public.cancel_my_order(p_order_id uuid)
returns public.orders
language plpgsql security definer set search_path = public
as $$
declare
  v_order public.orders;
begin
  if auth.uid() is null then
    raise exception 'Silakan login terlebih dahulu' using errcode = '28000';
  end if;

  update public.orders
     set status = 'cancelled'
   where id = p_order_id
     and user_id = auth.uid()      -- hanya milik sendiri
     and status = 'pending'        -- order lunas tidak bisa dibatalkan
  returning * into v_order;

  if not found then
    raise exception 'Pesanan tidak bisa dibatalkan' using errcode = 'P0001';
  end if;
  return v_order;
end $$;

-- mark_order_paid: tambahan penjagaan, pesanan yang lewat batas waktu tidak bisa dibayar
-- walaupun statusnya belum sempat diubah oleh expire_stale_orders().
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
  if v_order.created_at < now() - interval '60 minutes' then
    raise exception 'Batas waktu pembayaran sudah lewat' using errcode = 'P0001';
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

revoke execute on function public.expire_stale_orders() from public, anon;
revoke execute on function public.cancel_my_order(uuid)  from public, anon;
grant  execute on function public.expire_stale_orders() to authenticated, service_role;
grant  execute on function public.cancel_my_order(uuid)  to authenticated;
-- mark_order_paid tetap hanya service_role (create or replace mempertahankan grant lama,
-- revoke diulang agar eksplisit)
revoke execute on function public.mark_order_paid(uuid, text) from public, anon, authenticated;
grant  execute on function public.mark_order_paid(uuid, text) to service_role;
