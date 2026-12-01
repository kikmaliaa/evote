import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Saldo vote user untuk event tertentu (0 jika belum punya wallet).
 * Filter user_id tetap eksplisit: admin bisa membaca semua wallet lewat RLS.
 */
export const getWalletBalance = cache(async (eventId: string, userId: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vote_wallets")
    .select("balance")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .maybeSingle();
  return data?.balance ?? 0;
});

/** Mutasi saldo (buku besar): pembelian (+) dan vote (-). */
export async function listLedger(eventId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wallet_ledger")
    .select("id, delta, reason, note, order_id, created_at")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`Gagal memuat riwayat saldo: ${error.message}`);
  return data;
}

export async function listOrders(eventId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id, code, total, total_votes, status, created_at, order_items(product_name, qty)")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`Gagal memuat pesanan: ${error.message}`);
  return data;
}

export async function listMyVotes(eventId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("votes")
    .select("id, amount, created_at, candidates(name, slug, number)")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`Gagal memuat riwayat vote: ${error.message}`);
  return data;
}
