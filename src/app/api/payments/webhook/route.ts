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
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 401 });
  }

  try {
    const outcome = await processVerifiedNotification(notification);
    return NextResponse.json({ ok: true, ...outcome });
  } catch (e) {
    // 500 -> gateway akan retry; aman karena pemrosesan idempotent.
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
