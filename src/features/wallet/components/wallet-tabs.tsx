"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, ChevronRight, History, Receipt, Vote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/empty-state";
import { formatDateTime, formatNumber, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ORDER_STATUS } from "@/features/orders/utils";
import type { Enums } from "@/types";

type Ledger = {
  id: string;
  delta: number;
  reason: Enums<"ledger_reason">;
  note: string | null;
  order_id: string | null;
  created_at: string;
};
type OrderRow = {
  id: string;
  code: string;
  total: number;
  total_votes: number;
  status: Enums<"order_status">;
  created_at: string;
  order_items: { product_name: string; qty: number }[];
};
type VoteRow = {
  id: string;
  amount: number;
  created_at: string;
  candidates: { name: string; slug: string; number: number } | null;
};

export function WalletTabs({
  ledger,
  orders,
  votes,
}: {
  ledger: Ledger[];
  orders: OrderRow[];
  votes: VoteRow[];
}) {
  return (
    <Tabs defaultValue="mutasi">
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="mutasi">
          <History aria-hidden /> Mutasi
        </TabsTrigger>
        <TabsTrigger value="pesanan">
          <Receipt aria-hidden /> Pesanan
        </TabsTrigger>
        <TabsTrigger value="vote">
          <Vote aria-hidden /> Vote
        </TabsTrigger>
      </TabsList>

      <TabsContent value="mutasi">
        {ledger.length === 0 ? (
          <EmptyState
            icon={History}
            title="Belum ada mutasi"
            description="Saldo bertambah setelah pembelian lunas, dan berkurang saat kamu vote."
          />
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {ledger.map((l) => {
              const credit = l.delta > 0;
              return (
                <li key={l.id} className="flex items-center gap-3 p-4">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full",
                      credit ? "bg-success/10 text-success" : "bg-primary/10 text-primary",
                    )}
                  >
                    {credit ? (
                      <ArrowDownLeft className="size-4" aria-hidden />
                    ) : (
                      <ArrowUpRight className="size-4" aria-hidden />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{l.note ?? (credit ? "Pembelian" : "Vote")}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(l.created_at)}</p>
                  </div>
                  <p className={cn("font-bold tabular-nums", credit ? "text-success" : "text-foreground")}>
                    {credit ? "+" : ""}
                    {formatNumber(l.delta)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </TabsContent>

      <TabsContent value="pesanan">
        {orders.length === 0 ? (
          <EmptyState icon={Receipt} title="Belum ada pesanan" />
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {orders.map((o) => {
              const s = ORDER_STATUS[o.status];
              return (
                <li key={o.id}>
                  <Link
                    href={`/pembayaran/${o.id}`}
                    className="flex items-center gap-3 p-4 transition-colors hover:bg-secondary/50 focus-visible:bg-secondary/50 focus-visible:outline-none"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold">{o.code}</span>
                        <Badge variant={s.variant}>{s.label}</Badge>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        {o.order_items.map((i) => `${i.product_name} ×${i.qty}`).join(", ")}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(o.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold tabular-nums">{formatRupiah(o.total)}</p>
                      <p className="text-xs text-primary">+{formatNumber(o.total_votes)} suara</p>
                    </div>
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </TabsContent>

      <TabsContent value="vote">
        {votes.length === 0 ? (
          <EmptyState
            icon={Vote}
            title="Belum ada suara diberikan"
            description="Dukung delegasi budaya favoritmu sekarang."
          />
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {votes.map((v) => (
              <li key={v.id} className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  {v.candidates ? (
                    <Link href={`/kandidat/${v.candidates.slug}`} className="font-medium hover:underline">
                      No. {v.candidates.number} · {v.candidates.name}
                    </Link>
                  ) : (
                    <p className="font-medium">Kandidat dihapus</p>
                  )}
                  <p className="text-xs text-muted-foreground">{formatDateTime(v.created_at)}</p>
                </div>
                <p className="font-bold text-primary tabular-nums">{formatNumber(v.amount)} suara</p>
              </li>
            ))}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  );
}
