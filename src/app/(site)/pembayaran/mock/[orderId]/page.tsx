import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { CheckCircle2, ChevronDown, FlaskConical, ShieldCheck, X, XCircle } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { BrandLogo } from "@/components/layout/brand-logo";
import { getOrderWithItems } from "@/features/orders/queries";
import { PendingPoller } from "@/features/orders/components/pending-poller";
import { paymentDeadline } from "@/features/orders/utils";
import { simulateMockPayment } from "@/features/payments/actions";
import { CheckStatusButton } from "@/features/payments/components/check-status-button";
import { CopyButton } from "@/features/payments/components/copy-button";
import { DownloadQrButton } from "@/features/payments/components/download-qr-button";
import { PaymentCountdown } from "@/features/payments/components/payment-countdown";
import { formatNumber, formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Pembayaran QRIS (Simulasi)", robots: { index: false } };
export const dynamic = "force-dynamic";

const HOW_TO_PAY = [
  "Buka aplikasi e-wallet atau mobile banking yang mendukung QRIS.",
  "Pilih menu Scan / Bayar, lalu arahkan kamera ke kode QR.",
  "Periksa nominal dan nama merchant SUARANUSA FESTIVAL.",
  "Konfirmasi pembayaran. Status di halaman ini ter-update otomatis.",
];

/**
 * "Gateway" QRIS simulasi bergaya popup pembayaran. Kode QR berisi teks DEMO (bukan payload QRIS
 * sungguhan) sehingga tidak bisa dibayar dengan e-wallet asli. Pembayaran dipicu lewat Panel Tester,
 * yang mengirim notifikasi bertanda tangan HMAC dan diverifikasi server seperti webhook asli.
 */
export default async function MockGatewayPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = await getOrderWithItems(orderId);
  if (!order) notFound();
  if (order.status !== "pending") redirect(`/pembayaran/${order.id}`);

  const pay = simulateMockPayment.bind(null, order.id, "paid");
  const fail = simulateMockPayment.bind(null, order.id, "failed");

  const qrPayload = `SUARANUSA-DEMO|${order.code}|${order.total}|BUKAN-QRIS-ASLI`;
  const qrSvg = await QRCode.toString(qrPayload, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#2a1a10", light: "#ffffff" },
  });

  return (
    <div className="px-4 py-8 sm:py-12">
      <PendingPoller />
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl border-2 border-emas bg-card shadow-2xl">
        {/* Header gateway */}
        <div className="flex items-center justify-between bg-marun-tua px-5 py-3.5">
          <span className="flex items-center gap-2">
            <BrandLogo />
            <span className="rounded-full bg-emas px-2 py-0.5 text-[11px] font-bold tracking-wider text-marun-tua uppercase">
              Pay
            </span>
          </span>
          <Link
            href={`/pembayaran/${order.id}`}
            aria-label="Tutup"
            className="grid size-9 place-items-center rounded-full text-krem transition-colors hover:bg-white/10"
          >
            <X className="size-5" aria-hidden />
          </Link>
        </div>

        {/* Nominal + Order ID + detail */}
        <div className="space-y-1 bg-secondary/70 px-5 py-4">
          <div className="flex items-center gap-1.5">
            <p className="text-3xl font-bold text-cokelat tabular-nums dark:text-krem">
              {formatRupiah(order.total)}
            </p>
            <CopyButton value={String(order.total)} label="Nominal" />
          </div>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 items-center gap-1 text-muted-foreground">
                <span className="truncate">
                  Order ID <span className="font-mono">#{order.code}</span>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1 font-semibold text-emas-tua">
                Detail
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </span>
            </summary>
            <ul className="mt-3 space-y-1.5 border-t pt-3 text-sm">
              {order.order_items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3">
                  <span>
                    {i.product_name} <span className="text-muted-foreground">× {i.qty}</span>
                  </span>
                  <span className="tabular-nums">{formatRupiah(i.unit_price * i.qty)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3 pt-1 font-semibold">
                <span>Suara yang didapat</span>
                <span className="text-marun dark:text-emas">+{formatNumber(order.total_votes)} suara</span>
              </li>
            </ul>
          </details>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            Salin Order ID <CopyButton value={order.code} label="Order ID" className="size-6" />
          </div>
        </div>

        <PaymentCountdown deadline={paymentDeadline(order.created_at)} />

        <div className="space-y-4 p-5">
          {/* Kartu QRIS */}
          <div className="relative mx-auto max-w-[280px] overflow-hidden rounded-xl border bg-white p-4 text-center text-[#2a1a10] shadow-sm">
            <span className="absolute -top-6 -left-6 size-12 rotate-45 bg-marun" aria-hidden />
            <span className="absolute -right-6 -bottom-6 size-12 rotate-45 bg-marun" aria-hidden />
            <div className="mb-1 flex items-center justify-center gap-2">
              <span className="text-xl font-black tracking-tight">QRIS</span>
              <span className="rounded bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-white">
                DEMO
              </span>
            </div>
            <p className="text-[11px] font-semibold tracking-wide uppercase">SuaraNusa Festival</p>
            <p className="mb-2 text-[10px] text-[#7a5a40]">NMID: DEMO-{order.code.slice(-8)}</p>
            <div
              className="mx-auto w-full max-w-[220px] [&>svg]:h-auto [&>svg]:w-full"
              role="img"
              aria-label={`Kode QR demo untuk pesanan ${order.code}`}
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <p className="mt-2 text-left text-[11px]">Dicetak oleh: SuaraNusa Pay (simulasi)</p>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            QR demo, <b>tidak bisa</b> dibayar dengan e-wallet sungguhan.
          </p>

          {/* Cara bayar */}
          <details className="group rounded-lg border px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-marun dark:text-emas [&::-webkit-details-marker]:hidden">
              Cara bayar
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
              {HOW_TO_PAY.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </details>

          <div className="space-y-2 border-t pt-4">
            <DownloadQrButton svg={qrSvg} filename={`QRIS-DEMO-${order.code}.svg`} />
            <CheckStatusButton />
          </div>
        </div>

        {/* Panel tester: satu-satunya cara memicu hasil pembayaran di skenario palsu */}
        <div className="border-t-2 border-dashed border-emas/70 bg-warning/10 p-5">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <FlaskConical className="size-4 text-emas-tua" aria-hidden /> Panel tester (khusus demo)
          </p>
          <p className="mt-1 mb-3 text-xs text-muted-foreground">
            Tiru hasil scan QR. Server menerima notifikasi bertanda tangan HMAC dan memverifikasinya, sama
            seperti webhook gateway asli.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <form action={pay}>
              <SubmitButton
                size="lg"
                pendingText="Memproses…"
                className="w-full bg-success text-success-foreground hover:bg-success/90"
              >
                <CheckCircle2 aria-hidden /> Scan berhasil
              </SubmitButton>
            </form>
            <form action={fail}>
              <SubmitButton size="lg" variant="outline" pendingText="Memproses…" className="w-full">
                <XCircle className="text-destructive" aria-hidden /> Simulasikan gagal
              </SubmitButton>
            </form>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-4 flex max-w-md items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <ShieldCheck className="size-4 text-success" aria-hidden /> Simulasi pembayaran, tidak ada uang
        sungguhan yang ditarik.
      </p>
    </div>
  );
}
