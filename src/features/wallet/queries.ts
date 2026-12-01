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
