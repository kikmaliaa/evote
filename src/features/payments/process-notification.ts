import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { VerifiedNotification } from "./types";

/**
 * Satu-satunya jalur yang menambah saldo vote: notifikasi TERVERIFIKASI -> RPC mark_order_paid (service_role).
 * Idempotent: notifikasi ganda untuk order yang sama tidak menambah saldo dua kali (dijaga di DB).
 */
export async function processVerifiedNotification(n: VerifiedNotification) {
  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select("id, status")
    .eq("code", n.orderCode)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!order) throw new Error(`Order ${n.orderCode} tidak ditemukan`);

  if (n.status === "paid") {
    const { data: credited, error: rpcError } = await admin.rpc("mark_order_paid", {
      p_order_id: order.id,
      p_payment_ref: n.paymentRef ?? undefined,
    });
    if (rpcError) throw new Error(rpcError.message);
    return { orderId: order.id, result: credited ? "credited" : "already_processed" } as const;
  }

  if (n.status === "failed" || n.status === "expired") {
    const { error: rpcError } = await admin.rpc("mark_order_failed", {
      p_order_id: order.id,
      p_status: n.status,
    });
    if (rpcError) throw new Error(rpcError.message);
    return { orderId: order.id, result: n.status } as const;
  }

  return { orderId: order.id, result: "ignored" } as const;
}
