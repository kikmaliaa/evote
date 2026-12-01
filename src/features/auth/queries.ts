import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** User login + profile-nya (null jika belum login). Selalu validasi via getUser(), bukan getSession(). */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return {
    id: user.id,
    email: user.email ?? "",
    name: profile?.full_name || user.email?.split("@")[0] || "Pengguna",
    role: profile?.role ?? "user",
    avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
  };
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
