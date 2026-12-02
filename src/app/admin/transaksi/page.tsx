import type { Metadata } from "next";
import Link from "next/link";
import { Receipt, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { expireStaleOrders } from "@/features/orders/queries";
import { adminListOrders } from "@/features/admin/queries";
import { ORDER_STATUS } from "@/features/orders/utils";
import { formatDateTime, formatNumber, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Enums } from "@/types";

export const metadata: Metadata = { title: "Transaksi" };

const FILTERS: { value: Enums<"order_status"> | "all"; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "paid", label: "Lunas" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Gagal" },
  { value: "expired", label: "Kedaluwarsa" },
  { value: "cancelled", label: "Dibatalkan" },
];

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status: rawStatus, q } = await searchParams;
  const status = FILTERS.some((f) => f.value === rawStatus && f.value !== "all")
    ? (rawStatus as Enums<"order_status">)
    : undefined;
  await expireStaleOrders();
  const event = await getCurrentEvent();
  const orders = event ? await adminListOrders(event.id, { status, q }) : [];
  const shownRevenue = orders.filter((o) => o.status === "paid").reduce((s, o) => s + o.total, 0);

  const href = (s: string) => {
    const p = new URLSearchParams();
    if (s !== "all") p.set("status", s);
    if (q) p.set("q", q);
    const qs = p.toString();
    return `/admin/transaksi${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Transaksi"
        description={`${orders.length} transaksi ditampilkan · pendapatan lunas ${formatRupiah(shownRevenue)}`}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status">
          {FILTERS.map((f) => {
            const active = (status ?? "all") === f.value;
            return (
              <Link
                key={f.value}
                href={href(f.value)}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  active ? "border-primary bg-primary text-primary-foreground" : "hover:bg-secondary",
                )}
              >
                {f.label}
              </Link>
            );
          })}
        </div>
        <form className="flex gap-2" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <Input
            name="q"
            defaultValue={q}
            placeholder="Cari kode order…"
            aria-label="Cari kode order"
            className="sm:w-56"
          />
          <Button type="submit" variant="outline" size="icon" aria-label="Cari">
            <Search aria-hidden />
          </Button>
        </form>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Tidak ada transaksi"
          description="Coba ubah filter atau kata kunci."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Kode / Waktu
                </th>
                <th scope="col" className="px-4 py-3">
                  Pembeli
                </th>
                <th scope="col" className="px-4 py-3">
                  Item
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Vote
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((o) => (
                <tr key={o.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-mono font-semibold">{o.code}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(o.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">{o.buyer}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {o.order_items.map((i) => `${i.product_name} ×${i.qty}`).join(", ")}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatRupiah(o.total)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">+{formatNumber(o.total_votes)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={ORDER_STATUS[o.status].variant}>{ORDER_STATUS[o.status].label}</Badge>
                    {o.payment_ref && (
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">{o.payment_ref}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
