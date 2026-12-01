import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { serverEnv } from "@/lib/env.server";
import type { PaymentProvider } from "../types";

/**
 * Mock Payment Gateway: meniru gateway sungguhan.
 * - createPayment -> URL halaman bayar simulasi
 * - "gateway" mengirim notifikasi bertanda tangan HMAC-SHA256 (header x-mock-signature)
 * - verifyNotification memvalidasi signature persis seperti webhook asli
 */
const bodySchema = z.object({
  order_code: z.string().min(1),
  status: z.enum(["paid", "failed", "expired", "pending"]),
  transaction_id: z.string().min(1),
});
export type MockNotificationBody = z.infer<typeof bodySchema>;

export function signMockBody(raw: string) {
  return createHmac("sha256", serverEnv.MOCK_PAYMENT_SECRET).update(raw).digest("hex");
}

export function buildMockNotification(orderCode: string, status: "paid" | "failed") {
  const body: MockNotificationBody = {
    order_code: orderCode,
    status,
    transaction_id: `MOCK-${randomUUID().slice(0, 8).toUpperCase()}`,
  };
  const raw = JSON.stringify(body);
  return { raw, signature: signMockBody(raw) };
}

export const mockProvider: PaymentProvider = {
  name: "mock",

  async createPayment(order) {
    return { redirectUrl: `/pembayaran/mock/${order.id}` };
  },

  async verifyNotification(body, headers) {
    const raw = typeof body === "string" ? body : JSON.stringify(body);
    const given = Buffer.from(headers.get("x-mock-signature") ?? "", "hex");
    const expected = Buffer.from(signMockBody(raw), "hex");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      throw new Error("Signature notifikasi tidak valid");
    }
    const parsed = bodySchema.parse(JSON.parse(raw));
    return { orderCode: parsed.order_code, status: parsed.status, paymentRef: parsed.transaction_id };
  },
};
