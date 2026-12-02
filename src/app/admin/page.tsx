import Link from "next/link";
import { Banknote, CalendarX, Clock, Lock, Receipt, Unlock, Users, Vote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { expireStaleOrders } from "@/features/orders/queries";
import { getVotingState } from "@/features/events/utils";
import { VotingStatusBadge } from "@/features/events/components/voting-status-badge";
import { adminListCandidates, adminListOrders, getEventStats } from "@/features/admin/queries";
import { setEventStatus } from "@/features/admin/actions";
import { ConfirmSubmitButton } from "@/components/submit-button";
import { LiveLeaderboard } from "@/features/candidates/components/live-leaderboard";
import { ORDER_STATUS } from "@/features/orders/utils";
import { formatDateTime, formatNumber, formatRupiah } from "@/lib/format";

export default async function AdminOverviewPage() {
  await expireStaleOrders();
  const event = await getCurrentEvent();
  if (!event)
    return (
      <EmptyState
        icon={CalendarX}
        title="Event belum dibuat"
        description="Jalankan seed atau buat event di database."
      />
    );

  const [stats, candidates, recent] = await Promise.all([
    getEventStats(event.id),
    adminListCandidates(event.id),
    adminListOrders(event.id, { limit: 5 }),
  ]);
  const state = getVotingState(event);
  const isOpen = event.status === "open";

  const cards = [
    {
      label: "Total pendapatan",
      value: formatRupiah(Number(stats.revenue)),
      icon: Banknote,
      tone: "text-success bg-success/10",
    },
    {
      label: "Order lunas",
      value: formatNumber(Number(stats.paid_orders)),
      icon: Receipt,
      tone: "text-primary bg-primary/10",
    },
    {
      label: "Order pending",
      value: formatNumber(Number(stats.pending_orders)),
      icon: Clock,
      tone: "text-warning-foreground bg-warning/20 dark:text-warning",
    },
    {
      label: "Suara masuk",
      value: formatNumber(Number(stats.votes_cast)),
      icon: Vote,
      tone: "text-primary bg-primary/10",
    },
    {
      label: "Jumlah voter",
      value: formatNumber(Number(stats.voters)),
      icon: Users,
      tone: "text-primary bg-primary/10",
    },
  ];

  return (
    <>
      <PageHeader title="Ringkasan" description={event.name}>
        <div className="flex items-center gap-2">
          <VotingStatusBadge state={state} />
          <form action={setEventStatus.bind(null, event.id, isOpen ? "closed" : "open")}>
            <ConfirmSubmitButton
              variant={isOpen ? "destructive" : "default"}
              size="sm"
              confirm={
                isOpen
                  ? "Tutup periode voting sekarang? User tidak bisa vote & membeli lagi."
                  : "Buka periode voting?"
              }
            >
              {isOpen ? <Lock aria-hidden /> : <Unlock aria-hidden />}
              {isOpen ? "Tutup voting" : "Buka voting"}
            </ConfirmSubmitButton>
          </form>
        </div>
      </PageHeader>
      <p className="-mt-3 text-sm text-muted-foreground">
        Periode: {formatDateTime(event.start_at)} – {formatDateTime(event.end_at)}
        {isOpen && state === "closed" && " · deadline sudah lewat, voting otomatis terkunci"}
      </p>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <span className={`mb-3 grid size-9 place-items-center rounded-lg ${tone}`}>
              <Icon className="size-4" aria-hidden />
            </span>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-lg font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 space-y-3 rounded-xl border bg-card p-5">
          <h2 className="font-bold">Perolehan suara</h2>
          <LiveLeaderboard eventId={event.id} initial={candidates.filter((c) => c.is_active)} />
        </section>
        <section className="min-w-0 space-y-3 rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Transaksi terbaru</h2>
            <Button asChild variant="link" size="sm" className="px-0">
              <Link href="/admin/transaksi">Lihat semua</Link>
            </Button>
          </div>
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Belum ada transaksi.</p>
          ) : (
            <ul className="divide-y">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{o.buyer}</p>
                    <p className="font-mono text-xs text-muted-foreground">{o.code}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums">{formatRupiah(o.total)}</p>
                    <Badge variant={ORDER_STATUS[o.status].variant}>{ORDER_STATUS[o.status].label}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
