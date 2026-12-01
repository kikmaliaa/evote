import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";

/** Event aktif (dari env NEXT_PUBLIC_EVENT_SLUG). Di-cache per request dengan React cache(). */
export const getCurrentEvent = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("slug", publicEnv.NEXT_PUBLIC_EVENT_SLUG)
    .maybeSingle();
  if (error) throw new Error(`Gagal memuat event: ${error.message}`);
  return data;
});
