import { NextResponse, type NextRequest } from "next/server";
import { getPaymentProvider } from "@/features/payments";
import { processVerifiedNotification } from "@/features/payments/process-notification";

/** Endpoint webhook gateway (Midtrans / mock). Body mentah dipakai untuk verifikasi signature. */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  let notification;
  try {
    notification = await getPaymentProvider().verifyNotification(raw, request.headers);
  } catch (e) {
    // Detail hanya di log server; jangan bocorkan konfigurasi ke pemanggil.
    console.error("[webhook] notifikasi ditolak:", e);
    return NextResponse.json({ ok: false, error: "Notifikasi ditolak" }, { status: 401 });
  }

  try {
    const outcome = await processVerifiedNotification(notification);
    return NextResponse.json({ ok: true, ...outcome });
  } catch (e) {
    // 500 -> gateway akan retry; aman karena pemrosesan idempotent.
    console.error("[webhook] gagal memproses:", e);
    return NextResponse.json({ ok: false, error: "Gagal memproses notifikasi" }, { status: 500 });
  }
}
