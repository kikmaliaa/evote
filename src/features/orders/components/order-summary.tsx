import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDateTime, formatNumber, formatRupiah } from "@/lib/format";
import type { Order, OrderItem } from "@/types";
import { ORDER_STATUS } from "../utils";

/** Ringkasan order / invoice sederhana. */
export function OrderSummary({ order, items }: { order: Order; items: OrderItem[] }) {
  const s = ORDER_STATUS[order.status];
  return (
    <section className="space-y-4 rounded-xl border bg-card p-5" aria-label="Rincian pesanan">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs text-muted-foreground">No. pesanan</p>
          <p className="font-mono font-semibold">{order.code}</p>
        </div>
        <Badge variant={s.variant}>{s.label}</Badge>
      </div>
      <ul className="space-y-2 text-sm">
        {items.map((i) => (
          <li key={i.id} className="flex justify-between gap-3">
            <span>
              {i.product_name} <span className="text-muted-foreground">× {i.qty}</span>
              <span className="block text-xs text-primary">+{formatNumber(i.votes_granted)} suara</span>
            </span>
            <span className="tabular-nums">{formatRupiah(i.unit_price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <Separator />
      <dl className="space-y-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Total suara</dt>
          <dd className="font-semibold text-primary">+{formatNumber(order.total_votes)} suara</dd>
        </div>
        <div className="flex justify-between text-base">
          <dt className="font-semibold">Total</dt>
          <dd className="font-extrabold tabular-nums">{formatRupiah(order.total)}</dd>
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <dt>Dibuat</dt>
          <dd>{formatDateTime(order.created_at)}</dd>
        </div>
        {order.paid_at && (
          <div className="flex justify-between text-xs text-muted-foreground">
            <dt>Dibayar</dt>
            <dd>{formatDateTime(order.paid_at)}</dd>
          </div>
        )}
        {order.payment_ref && (
          <div className="flex justify-between text-xs text-muted-foreground">
            <dt>Ref. pembayaran</dt>
            <dd className="font-mono">{order.payment_ref}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
