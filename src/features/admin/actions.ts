"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentEvent } from "@/features/events/queries";
import { requireAdmin } from "./guard";
import {
  candidateSchema,
  eventSchema,
  friendlyDbError,
  productSchema,
  toFieldErrors,
  type FormState,
} from "./schemas";

function done(path: string, msg: string): never {
  revalidatePath("/", "layout");
  redirect(`${path}?msg=${encodeURIComponent(msg)}`);
}

// ---------------------------------------------------------------- Event
export async function updateEvent(eventId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = eventSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };

  const supabase = await createClient();
  const { error } = await supabase.from("events").update(parsed.data).eq("id", eventId);
  if (error) return { error: friendlyDbError(error) };
  done("/admin/event", "Event disimpan");
}

/** Buka / tutup periode voting dengan 1 klik dari dashboard. */
export async function setEventStatus(eventId: string, status: "open" | "closed") {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("events").update({ status }).eq("id", eventId);
  if (error) throw new Error(friendlyDbError(error));
  done("/admin", status === "open" ? "Voting dibuka" : "Voting ditutup");
}

// ---------------------------------------------------------------- Kandidat
export async function saveCandidate(
  candidateId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const event = await getCurrentEvent();
  if (!event) return { error: "Event tidak ditemukan" };

  const parsed = candidateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };

  const supabase = await createClient();
  // vote_count TIDAK pernah dikirim dari form (dan dijaga trigger di DB).
  const { error } = candidateId
    ? await supabase.from("candidates").update(parsed.data).eq("id", candidateId)
    : await supabase.from("candidates").insert({ ...parsed.data, event_id: event.id });
  if (error)
    return error.code === "23505"
      ? { fieldErrors: { slug: "Slug sudah dipakai kandidat lain" } }
      : { error: friendlyDbError(error) };
  done("/admin/kandidat", candidateId ? "Kandidat diperbarui" : "Kandidat ditambahkan");
}

export async function deleteCandidate(candidateId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data: c } = await supabase
    .from("candidates")
    .select("vote_count")
    .eq("id", candidateId)
    .maybeSingle();
  if (c && c.vote_count > 0) {
    // Menghapus kandidat bersuara akan menghapus riwayat vote user: tolak, cukup nonaktifkan.
    done("/admin/kandidat", "Kandidat sudah punya vote, tidak bisa dihapus. Nonaktifkan saja.");
  }
  const { error } = await supabase.from("candidates").delete().eq("id", candidateId);
  if (error) done("/admin/kandidat", friendlyDbError(error));
  done("/admin/kandidat", "Kandidat dihapus");
}

// ---------------------------------------------------------------- Produk & Ballot
export async function saveProduct(
  productId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const event = await getCurrentEvent();
  if (!event) return { error: "Event tidak ditemukan" };

  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };

  const supabase = await createClient();
  const { error } = productId
    ? await supabase.from("products").update(parsed.data).eq("id", productId)
    : await supabase.from("products").insert({ ...parsed.data, event_id: event.id });
  if (error) return { error: friendlyDbError(error) };
  done("/admin/produk", productId ? "Produk diperbarui" : "Produk ditambahkan");
}

export async function deleteProduct(productId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) done("/admin/produk", friendlyDbError(error)); // FK restrict: sudah pernah dibeli
  done("/admin/produk", "Produk dihapus");
}

export async function toggleActive(table: "candidates" | "products", id: string, isActive: boolean) {
  await requireAdmin();
  // Argumen server action bisa dipalsukan dari client: validasi saat runtime, jangan andalkan tipe TS.
  if (table !== "candidates" && table !== "products") throw new Error("Tabel tidak valid");
  const supabase = await createClient();
  const { error } = await supabase.from(table).update({ is_active: isActive }).eq("id", id);
  const path = table === "candidates" ? "/admin/kandidat" : "/admin/produk";
  if (error) done(path, friendlyDbError(error));
  done(path, isActive ? "Diaktifkan" : "Dinonaktifkan");
}
