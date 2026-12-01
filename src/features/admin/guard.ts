import "server-only";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/features/auth/queries";

/** Lapis 1 (UI/server action). Lapis 2 tetap RLS + is_admin() di database. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") notFound(); // sembunyikan keberadaan halaman admin
  return user;
}
