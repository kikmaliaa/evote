import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarX, ShoppingBag, Ticket, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { getCurrentUser } from "@/features/auth/queries";
import { getCurrentEvent } from "@/features/events/queries";
import { getVotingState } from "@/features/events/utils";
import { VotingStatusBadge } from "@/features/events/components/voting-status-badge";
import { getWalletBalance, listLedger, listMyVotes, listOrders } from "@/features/wallet/queries";
import { WalletTabs } from "@/features/wallet/components/wallet-tabs";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Vote Wallet", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function WalletPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/wallet");
  const event = await getCurrentEvent();
  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState icon={CalendarX} title="Belum ada event aktif" />
      </div>
    );
  }

  const [balance, ledger, orders, votes] = await Promise.all([
    getWalletBalance(event.id, user.id),
    listLedger(event.id, user.id),
    listOrders(event.id, user.id),
    listMyVotes(event.id, user.id),
  ]);
  const totalVoted = votes.reduce((s, v) => s + v.amount, 0);
  const state = getVotingState(event);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <section className="from-primary relative overflow-hidden rounded-2xl bg-gradient-to-br to-[oklch(0.4_0.2_300)] p-6 text-white shadow-lg">
        <Ticket className="absolute -right-4 -bottom-6 size-36 rotate-12 opacity-10" aria-hidden />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm opacity-80">Saldo vote · {event.name}</p>
            <p className="mt-1 text-5xl font-extrabold tabular-nums">{formatNumber(balance)}</p>
            <p className="mt-1 text-sm opacity-80">Sudah kamu gunakan: {formatNumber(totalVoted)} vote</p>
          </div>
          <VotingStatusBadge state={state} className="bg-white/15 text-white" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button asChild variant="accent" size="lg">
            <Link href="/toko">
              <ShoppingBag aria-hidden /> Beli Vote
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            className="text-primary bg-white hover:bg-white/90"
            disabled={balance === 0}
          >
            <Link href="/kandidat">
              <Vote aria-hidden /> Vote Sekarang
            </Link>
          </Button>
        </div>
      </section>

      <WalletTabs ledger={ledger} orders={orders} votes={votes} />
    </div>
  );
}
