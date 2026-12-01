import { Ticket } from "lucide-react";
import type { Order, OrderItem } from "@/types";

/** E-ticket sederhana untuk item bertipe produk (tiket) pada order yang sudah lunas. */
export function ETicket({
  order,
  items,
  eventName,
  location,
}: {
  order: Order;
  items: OrderItem[];
  eventName: string;
  location?: string | null;
}) {
  const tickets = items.filter((i) => i.product_type === "product");
  if (order.status !== "paid" || tickets.length === 0) return null;

  return (
    <section className="space-y-3" aria-label="E-ticket">
      <h2 className="font-bold">E-Ticket</h2>
      {tickets.map((t) => (
        <div
          key={t.id}
          className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-[oklch(0.4_0.2_300)] p-5 text-white"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs tracking-wider uppercase opacity-80">{eventName}</p>
              <p className="text-lg font-bold">{t.product_name}</p>
              {location && <p className="text-sm opacity-90">{location}</p>}
            </div>
            <Ticket className="size-8 opacity-80" aria-hidden />
          </div>
          <div className="mt-4 flex items-end justify-between border-t border-dashed border-white/40 pt-3">
            <div>
              <p className="text-xs opacity-80">Kode tiket</p>
              <p className="font-mono text-lg font-bold tracking-widest">{order.code}</p>
            </div>
            <p className="text-2xl font-extrabold">{t.qty}×</p>
          </div>
        </div>
      ))}
      <p className="text-xs text-muted-foreground">Tunjukkan kode ini di pintu masuk venue.</p>
    </section>
  );
}
