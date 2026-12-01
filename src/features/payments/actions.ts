"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { serverEnv } from "@/lib/env.server";
import { buildMockNotification, mockProvider } from "./providers/mock";
import { processVerifiedNotification } from "./process-notification";

/**
 * Tombol "Bayar Sukses / Gagal" di halaman mock gateway.
 * Mensimulasikan gateway mengirim webhook bertanda tangan -> diverifikasi -> diproses,
 * memakai jalur kode yang SAMA dengan /api/payments/webhook.
 */
export async function simulateMockPayment(orderId: string, outcome: "paid" | "failed") {
  if (serverEnv.PAYMENT_PROVIDER !== "mock") throw new Error("Mock gateway tidak aktif");

  // RLS: hanya pemilik order yang bisa membacanya.
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("id, code, status")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) throw new Error("Order tidak ditemukan");

  if (order.status === "pending") {
    try {
      const { raw, signature } = buildMockNotification(order.code, outcome);
      const verified = await mockProvider.verifyNotification(
        raw,
        new Headers({ "x-mock-signature": signature }),
      );
      await processVerifiedNotification(verified);
    } catch (e) {
      // Detail hanya di log server, jangan tampilkan konfigurasi ke pengunjung.
      console.error("[mock-payment] gagal memproses:", e);
      throw new Error("Pembayaran gagal diproses. Coba lagi beberapa saat.");
    }
  }

  revalidatePath("/", "layout");
  redirect(`/pembayaran/${order.id}`);
}
