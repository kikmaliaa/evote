"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/features/auth/queries";
import { getCurrentEvent } from "@/features/events/queries";
import { getPaymentProvider } from "@/features/payments";

const checkoutSchema = z
  .array(z.object({ productId: z.string().uuid(), qty: z.number().int().min(1).max(100) }))
  .min(1, "Keranjang kosong")
  .max(20);

export type CheckoutResult =
  { ok: true; redirectUrl: string } | { ok: false; error: string; needLogin?: boolean };

/** Klien hanya mengirim product_id + qty. Harga & bonus vote dihitung ulang oleh RPC create_order di DB. */
export async function checkout(items: { productId: string; qty: number }[]): Promise<CheckoutResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Silakan masuk untuk checkout", needLogin: true };

  const parsed = checkoutSchema.safeParse(items);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Keranjang tidak valid" };

  const event = await getCurrentEvent();
  if (!event) return { ok: false, error: "Event tidak ditemukan" };

  const supabase = await createClient();
  const { data: order, error } = await supabase.rpc("create_order", {
    p_event_id: event.id,
    p_items: parsed.data.map((i) => ({ product_id: i.productId, qty: i.qty })),
  });
  if (error || !order) return { ok: false, error: error?.message ?? "Gagal membuat pesanan" };

  try {
    const { redirectUrl } = await getPaymentProvider().createPayment(order, {
      name: user.name,
      email: user.email,
    });
    revalidatePath("/wallet");
    return { ok: true, redirectUrl };
  } catch (e) {
    // Detail (mis. env belum di-set) hanya di log server, jangan tampilkan ke pengunjung.
    console.error("[checkout] gagal membuat pembayaran:", e);
    return { ok: false, error: "Layanan pembayaran sedang tidak tersedia. Coba lagi beberapa saat." };
  }
}
