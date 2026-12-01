import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import { serverEnv } from "@/lib/env.server";
import type { Database } from "@/types/database";

/**
 * Client service_role: MELEWATI RLS. Hanya untuk operasi tepercaya di server,
 * mis. webhook pembayaran yang memanggil RPC mark_order_paid().
 * Jangan pernah dipakai dengan input user tanpa verifikasi.
 */
export function createAdminClient() {
  return createClient<Database>(publicEnv.NEXT_PUBLIC_SUPABASE_URL, serverEnv.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
