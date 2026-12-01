import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, CalendarX, MapPin, ShoppingBag, Ticket, Trophy, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { getCurrentEvent } from "@/features/events/queries";
import { getVotingState } from "@/features/events/utils";
import { Countdown } from "@/features/events/components/countdown";
import { VotingStatusBadge } from "@/features/events/components/voting-status-badge";
import { listCandidates } from "@/features/candidates/queries";
import { LiveLeaderboard } from "@/features/candidates/components/live-leaderboard";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    icon: ShoppingBag,
    title: "Beli tiket atau ballot",
    text: "Tiket Grand Final memberi bonus vote, paket ballot khusus untuk suara.",
  },
  {
    icon: Ticket,
    title: "Vote masuk ke wallet",
    text: "Setelah pembayaran terverifikasi, saldo vote otomatis bertambah.",
  },
  {
    icon: Vote,
    title: "Dukung finalis",
    text: "Bagikan vote ke satu atau beberapa finalis favoritmu, kapan saja.",
  },
];

export default async function HomePage() {
  const event = await getCurrentEvent();
  if (!event) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <EmptyState
          icon={CalendarX}
          title="Belum ada event aktif"
          description="Event voting akan segera hadir. Pantau terus!"
        />
      </div>
    );
  }

  const candidates = await listCandidates(event.id);
  const state = getVotingState(event);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden text-white">
        {event.banner_url && (
          <Image src={event.banner_url} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[oklch(0.16_0.06_278)] via-[oklch(0.2_0.1_278/0.85)] to-[oklch(0.3_0.15_278/0.55)]" />
        <div className="mx-auto max-w-6xl space-y-6 px-4 pt-14 pb-12 sm:pt-24 sm:pb-20">
          <VotingStatusBadge state={state} className="bg-white/15 text-white" />
          <div className="max-w-2xl space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{event.name}</h1>
            {event.tagline && <p className="text-lg text-white/85 sm:text-xl">{event.tagline}</p>}
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/80">
            {event.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden /> {event.location}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden /> Voting ditutup {formatDateTime(event.end_at)}
            </span>
          </div>
          {state !== "closed" && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-white/80">
                {state === "open" ? "Voting ditutup dalam" : "Voting dibuka dalam"}
              </p>
              <Countdown endAt={state === "open" ? event.end_at : event.start_at} />
            </div>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" variant="accent">
              <Link href="/kandidat">
                <Vote aria-hidden /> Vote Sekarang
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Link href="/toko">
                <ShoppingBag aria-hidden /> Beli Vote
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="cara-vote">
        <h2 id="cara-vote" className="mb-6 text-xl font-bold sm:text-2xl">
          Cara mendapatkan hak suara
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex gap-4 rounded-xl border bg-card p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-primary">Langkah {i + 1}</p>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Klasemen + deskripsi */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
              <Trophy className="size-6 text-accent" aria-hidden /> Klasemen sementara
            </h2>
            <Link
              href="/leaderboard"
              className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Lihat semua <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <LiveLeaderboard eventId={event.id} initial={candidates} limit={3} />
        </div>
        <aside className="space-y-3 rounded-xl border bg-secondary/50 p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">Tentang event</h2>
          <p className="leading-relaxed text-muted-foreground">{event.description}</p>
          <Button asChild variant="link" className="px-0">
            <Link href="/kandidat">
              Kenali {candidates.length} finalis <ArrowRight aria-hidden />
            </Link>
          </Button>
        </aside>
      </section>
    </>
  );
}
