import type { Order } from "@/types";

/** Notifikasi pembayaran yang sudah DIVERIFIKASI (signature valid). */
export type VerifiedNotification = {
  orderCode: string;
  status: "paid" | "failed" | "expired" | "pending";
  paymentRef: string | null;
};

/**
 * Kontrak gateway pembayaran. Ganti implementasi (mock -> midtrans) cukup lewat env PAYMENT_PROVIDER,
 * tanpa mengubah halaman checkout, webhook, maupun logika saldo.
 */
export interface PaymentProvider {
  readonly name: "mock" | "midtrans";
  /** Buat sesi pembayaran untuk order pending, kembalikan URL tujuan user. */
  createPayment(
    order: Pick<Order, "id" | "code" | "total">,
    customer: { name: string; email: string },
  ): Promise<{ redirectUrl: string }>;
  /** Verifikasi body webhook dari gateway. Lempar error jika signature tidak valid. */
  verifyNotification(body: unknown, headers: Headers): Promise<VerifiedNotification>;
}
