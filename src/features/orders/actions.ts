"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Pembeli membatalkan pesanan pending miliknya (divalidasi lagi di RPC cancel_my_order). */
export async function cancelOrder(orderId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) throw new Error("Pesanan tidak valid");
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_my_order", { p_order_id: orderId });
  if (error) {
    console.error("[cancel-order]", error);
    throw new Error("Pesanan tidak bisa dibatalkan.");
  }
  revalidatePath("/", "layout");
  redirect(`/pembayaran/${orderId}`);
}
