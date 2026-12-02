import type { Enums } from "@/types";

/** Batas waktu bayar; harus sama dengan interval di fungsi DB expire_stale_orders(). */
export const PAYMENT_WINDOW_MINUTES = 60;

export function paymentDeadline(createdAt: string) {
  return new Date(new Date(createdAt).getTime() + PAYMENT_WINDOW_MINUTES * 60_000).toISOString();
}

export const ORDER_STATUS: Record<
  Enums<"order_status">,
  { label: string; variant: "success" | "warning" | "destructive" | "secondary" }
> = {
  pending: { label: "Menunggu pembayaran", variant: "warning" },
  paid: { label: "Lunas", variant: "success" },
  failed: { label: "Gagal", variant: "destructive" },
  expired: { label: "Kedaluwarsa", variant: "secondary" },
  cancelled: { label: "Dibatalkan", variant: "secondary" },
};
