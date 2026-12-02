import "server-only";
import { createClient } from "@/lib/supabase/server";

/**
 * Kedaluwarsakan pesanan pending yang melewati batas waktu bayar (lazy expiry, tanpa cron).
 * Best-effort: kegagalan (mis. migration belum dijalankan) tidak boleh merusak halaman.
 */
export async function expireStaleOrders() {
  try {
    const supabase = await createClient();
    await supabase.rpc("expire_stale_orders");
  } catch {
    /* abaikan */
  }
}

/** Order + item milik user login (RLS memastikan bukan milik orang lain). */
export async function getOrderWithItems(orderId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  await expireStaleOrders();
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*, order_items(*)").eq("id", orderId).maybeSingle();
  return data;
}
