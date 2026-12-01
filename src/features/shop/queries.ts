import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const listProducts = cache(async (eventId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("event_id", eventId)
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`Gagal memuat produk: ${error.message}`);
  return data;
});
