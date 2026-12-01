-- =============================================================================
-- Hak akses tabel (GRANT) eksplisit.
-- Project Supabase baru tidak lagi otomatis memberi privilege tabel ke anon/authenticated,
-- jadi kita berikan seminimal mungkin. RLS tetap menyaring BARIS mana yang boleh diakses.
-- Catatan: TIDAK ada INSERT/UPDATE/DELETE untuk user pada orders, order_items,
-- vote_wallets, wallet_ledger, votes: perubahan hanya lewat fungsi SECURITY DEFINER.
-- =============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Publik (belum login): baca master data
grant select on public.events, public.candidates, public.products to anon;

-- User login: baca semua (dibatasi RLS), tulis master data (RLS: hanya admin), ubah profil sendiri
grant select on all tables in schema public to authenticated;
grant insert, update, delete on public.events, public.candidates, public.products to authenticated;
grant update on public.profiles to authenticated;

-- Server tepercaya (webhook pembayaran)
grant all on all tables in schema public to service_role;

-- Fungsi helper yang dipanggil di dalam policy RLS
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_event_voting_open(uuid) to anon, authenticated, service_role;
