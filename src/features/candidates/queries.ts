import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const listCandidates = cache(async (eventId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("candidates")
    .select("*")
    .eq("event_id", eventId)
    .eq("is_active", true)
    .order("number");
  if (error) throw new Error(`Gagal memuat kandidat: ${error.message}`);
  return data;
});

export const getCandidateBySlug = cache(async (eventId: string, slug: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("candidates")
    .select("*")
    .eq("event_id", eventId)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Gagal memuat kandidat: ${error.message}`);
  return data;
});
