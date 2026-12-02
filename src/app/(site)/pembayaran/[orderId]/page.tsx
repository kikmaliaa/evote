import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ban, CheckCircle2, Clock, Vote, Wallet, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentEvent } from "@/features/events/queries";
import { getOrderWithItems } from "@/features/orders/queries";
import { OrderSummary } from "@/features/orders/components/order-summary";
import { ETicket } from "@/features/orders/components/e-ticket";
import { PendingPoller } from "@/features/orders/components/pending-poller";
import { formatDateTime, formatNumber } from "@/lib/format";
import { ConfirmSubmitButton } from "@/components/submit-button";
import { cancelOrder } from "@/features/orders/actions";
import { PAYMENT_WINDOW_MINUTES, paymentDeadline } from "@/features/orders/utils";

export const metadata: Metadata = { title: "Status Pembayaran", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PaymentStatusPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const [order, event] = await Promise.all([getOrderWithItems(orderId), getCurrentEvent()]);
  if (!order) notFound();

  const view = {
    paid: {
      icon: CheckCircle2,
      color: "text-success bg-success/10",
      title: "Pembayaran berhasil!",
      text: `${formatNumber(order.total_votes)} suara sudah masuk ke wallet kamu.`,
    },
    pending: {
      icon: Clock,
      color: "text-warning-foreground bg-warning/20 dark:text-warning",
      title: "Menunggu pembayaran",
      text: `Selesaikan pembayaran sebelum ${formatDateTime(paymentDeadline(order.created_at))}. Halaman ini ter-update otomatis.`,
    },
    failed: {
      icon: XCircle,
      color: "text-destructive bg-destructive/10",
      title: "Pembayaran gagal",
      text: "Tidak ada saldo yang terpotong. Silakan coba lagi.",
    },
    expired: {
      icon: XCircle,
      color: "text-muted-foreground bg-muted",
      title: "Pesanan kedaluwarsa",
      text: `Batas waktu bayar ${PAYMENT_WINDOW_MINUTES} menit sudah lewat. Tidak ada saldo yang terpotong.`,
    },
    cancelled: {
      icon: Ban,
      color: "text-muted-foreground bg-muted",
      title: "Pesanan dibatalkan",
      text: "Pesanan ini sudah kamu batalkan. Tidak ada saldo yang terpotong.",
    },
  }[order.status];
  const Icon = view.icon;

  return (
    <div className="mx-auto max-w-lg space-y-6 px-4 py-10">
      {order.status === "pending" && <PendingPoller />}
      <div className="space-y-3 text-center" role="status">
        <span className={`mx-auto grid size-16 place-items-center rounded-full ${view.color}`}>
          <Icon className="size-8" aria-hidden />
        </span>
        <h1 className="text-2xl font-bold">{view.title}</h1>
        <p className="text-muted-foreground">{view.text}</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        {order.status === "paid" && (
          <>
            <Button asChild size="lg" className="flex-1">
              <Link href="/kandidat">
                <Vote aria-hidden /> Vote sekarang
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="flex-1">
              <Link href="/wallet">
                <Wallet aria-hidden /> Lihat wallet
              </Link>
            </Button>
          </>
        )}
        {order.status === "pending" && order.payment_provider === "mock" && (
          <Button asChild size="lg" className="flex-1">
            <Link href={`/pembayaran/mock/${order.id}`}>Lanjutkan pembayaran</Link>
          </Button>
        )}
        {order.status === "pending" && (
          <form action={cancelOrder.bind(null, order.id)} className="flex-1 sm:flex-none">
            <ConfirmSubmitButton
              size="lg"
              variant="outline"
              className="w-full"
              confirm="Batalkan pesanan ini? Pesanan yang dibatalkan tidak bisa dibayar lagi."
            >
              <Ban aria-hidden /> Batalkan pesanan
            </ConfirmSubmitButton>
          </form>
        )}
        {(order.status === "failed" || order.status === "expired" || order.status === "cancelled") && (
          <Button asChild size="lg" className="flex-1">
            <Link href="/toko">Kembali ke toko</Link>
          </Button>
        )}
      </div>

      <ETicket
        order={order}
        items={order.order_items}
        eventName={event?.name ?? "Event"}
        location={event?.location}
      />
      <OrderSummary order={order} items={order.order_items} />
    </div>
  );
}
