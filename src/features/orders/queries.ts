import "server-only";
import { createClient } from "@/lib/supabase/server";

/** Order + item milik user login (RLS memastikan bukan milik orang lain). */
export async function getOrderWithItems(orderId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*, order_items(*)").eq("id", orderId).maybeSingle();
  return data;
}
