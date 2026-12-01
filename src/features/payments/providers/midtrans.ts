import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { serverEnv } from "@/lib/env.server";
import type { PaymentProvider, VerifiedNotification } from "../types";

/**
 * Adapter Midtrans Snap (SANDBOX). Opsional: aktifkan dengan PAYMENT_PROVIDER=midtrans
 * + MIDTRANS_SERVER_KEY, lalu set Notification URL di dashboard Midtrans ke
 * https://<domain>/api/payments/webhook
 */
const SNAP_URL = "https://app.sandbox.midtrans.com/snap/v1/transactions";

const notificationSchema = z.object({
  order_id: z.string(),
  status_code: z.string(),
  gross_amount: z.string(),
  signature_key: z.string(),
  transaction_status: z.string(),
  fraud_status: z.string().optional(),
  transaction_id: z.string().optional(),
});

function serverKey() {
  if (!serverEnv.MIDTRANS_SERVER_KEY) throw new Error("MIDTRANS_SERVER_KEY belum di-set");
  return serverEnv.MIDTRANS_SERVER_KEY;
}

function mapStatus(n: z.infer<typeof notificationSchema>): VerifiedNotification["status"] {
  switch (n.transaction_status) {
    case "capture":
      return n.fraud_status === "accept" ? "paid" : "pending";
    case "settlement":
      return "paid";
    case "deny":
    case "cancel":
    case "failure":
      return "failed";
    case "expire":
      return "expired";
    default:
      return "pending";
  }
}

export const midtransProvider: PaymentProvider = {
  name: "midtrans",

  async createPayment(order, customer) {
    const res = await fetch(SNAP_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        authorization: `Basic ${Buffer.from(`${serverKey()}:`).toString("base64")}`,
      },
      body: JSON.stringify({
        transaction_details: { order_id: order.code, gross_amount: order.total },
        customer_details: { first_name: customer.name, email: customer.email },
        callbacks: { finish: `${process.env.NEXT_PUBLIC_SITE_URL}/pembayaran/${order.id}` },
      }),
    });
    if (!res.ok) throw new Error(`Midtrans error ${res.status}`);
    const data = (await res.json()) as { redirect_url: string };
    return { redirectUrl: data.redirect_url };
  },

  async verifyNotification(body) {
    const n = notificationSchema.parse(typeof body === "string" ? JSON.parse(body) : body);
    // signature_key = SHA512(order_id + status_code + gross_amount + server_key)
    const expected = createHash("sha512")
      .update(n.order_id + n.status_code + n.gross_amount + serverKey())
      .digest("hex");
    if (expected !== n.signature_key) throw new Error("Signature Midtrans tidak valid");
    return { orderCode: n.order_id, status: mapStatus(n), paymentRef: n.transaction_id ?? null };
  },
};
