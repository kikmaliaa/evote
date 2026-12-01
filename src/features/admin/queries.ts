import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types";

export async function getEventStats(eventId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_event_stats", { p_event_id: eventId });
  if (error) throw new Error(error.message);
  return data?.[0] ?? { revenue: 0, paid_orders: 0, pending_orders: 0, votes_cast: 0, voters: 0 };
}

/** Semua kandidat (termasuk nonaktif). RLS: admin bisa membaca yang nonaktif. */
export async function adminListCandidates(eventId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("candidates")
    .select("*")
    .eq("event_id", eventId)
    .order("number");
  if (error) throw new Error(error.message);
  return data;
}

export async function adminListProducts(eventId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("event_id", eventId)
    .order("type")
    .order("sort_order");
  if (error) throw new Error(error.message);
  return data;
}

export async function adminGetCandidate(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("candidates").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function adminGetProduct(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function adminListOrders(
  eventId: string,
  { status, q, limit = 100 }: { status?: Enums<"order_status">; q?: string; limit?: number },
) {
  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select(
      "id, code, user_id, total, total_votes, status, payment_provider, payment_ref, created_at, paid_at, order_items(product_name, qty)",
    )
    .eq("event_id", eventId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (status) query = query.eq("status", status);
  if (q) query = query.ilike("code", `%${q.replace(/[%_]/g, "")}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);

  // orders.user_id -> auth.users (bukan profiles), jadi nama pembeli diambil terpisah.
  const ids = Array.from(new Set(data.map((o) => o.user_id)));
  const { data: profiles } = ids.length
    ? await supabase.from("profiles").select("id, full_name").in("id", ids)
    : { data: [] as { id: string; full_name: string }[] };
  const names = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));
  return data.map((o) => ({ ...o, buyer: names.get(o.user_id) || "—" }));
}
