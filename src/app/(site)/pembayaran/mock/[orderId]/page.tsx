import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, FlaskConical, XCircle } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getOrderWithItems } from "@/features/orders/queries";
import { OrderSummary } from "@/features/orders/components/order-summary";
import { simulateMockPayment } from "@/features/payments/actions";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { paymentDeadline } from "@/features/orders/utils";

export const metadata: Metadata = { title: "Pembayaran (Simulasi)", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Halaman "gateway" simulasi. Di produksi, ini digantikan halaman Snap Midtrans. */
export default async function MockGatewayPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = await getOrderWithItems(orderId);
  if (!order) notFound();
  if (order.status !== "pending") redirect(`/pembayaran/${order.id}`);

  const pay = simulateMockPayment.bind(null, order.id, "paid");
  const fail = simulateMockPayment.bind(null, order.id, "failed");

  return (
    <div className="mx-auto max-w-lg space-y-6 px-4 py-10">
      <Alert variant="warning">
        <FlaskConical />
        <AlertTitle>Mode Simulasi</AlertTitle>
        <AlertDescription>
          Ini gateway pembayaran tiruan untuk demo. Tidak ada uang sungguhan yang ditarik. Hasilnya dikirim
          sebagai notifikasi bertanda tangan (HMAC) dan diverifikasi server, sama seperti webhook gateway
          asli.
        </AlertDescription>
      </Alert>

      <div className="space-y-1 text-center">
        <p className="text-sm text-muted-foreground">Total pembayaran</p>
        <p className="text-4xl font-extrabold tabular-nums">{formatRupiah(order.total)}</p>
        <p className="text-sm text-muted-foreground">
          Bayar sebelum <b className="text-foreground">{formatDateTime(paymentDeadline(order.created_at))}</b>
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <form action={pay}>
          <SubmitButton
            size="lg"
            pendingText="Memproses pembayaran…"
            className="w-full bg-success text-success-foreground hover:bg-success/90"
          >
            <CheckCircle2 aria-hidden /> Bayar Sukses
          </SubmitButton>
        </form>
        <form action={fail}>
          <SubmitButton size="lg" variant="outline" pendingText="Memproses…" className="w-full">
            <XCircle className="text-destructive" aria-hidden /> Simulasikan Gagal
          </SubmitButton>
        </form>
      </div>

      <OrderSummary order={order} items={order.order_items} />
    </div>
  );
}
