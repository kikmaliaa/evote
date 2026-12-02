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
import { BRAND } from "@/lib/brand";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    icon: ShoppingBag,
    title: "Beli tiket, merch, atau ballot",
    text: "Tiket & merchandise festival memberi bonus suara, paket ballot khusus untuk suara.",
  },
  {
    icon: Ticket,
    title: "Suara masuk ke wallet",
    text: "Setelah pembayaran terverifikasi, saldo suara otomatis bertambah.",
  },
  {
    icon: Vote,
    title: "Dukung delegasi",
    text: "Bagikan suara ke satu atau beberapa delegasi budaya favoritmu.",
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
      {/* Hero: marun + pola kawung, tumpal emas atas & bawah, gunungan di tengah */}
      <div className="tumpal" aria-hidden />
      <section className="bg-kawung px-4 pt-12 pb-14 text-center text-krem sm:pt-16 sm:pb-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5">
          <Image
            src="/logo-mark.svg"
            alt=""
            width={110}
            height={110}
            priority
            className="size-24 drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] sm:size-[110px]"
          />
          <p className="text-xs font-semibold tracking-[0.35em] text-emas uppercase sm:text-[13px]">
            {BRAND.label}
          </p>
          <h1 className="text-[clamp(30px,5.5vw,60px)] leading-[1.1] font-bold text-balance">{event.name}</h1>
          <p className="max-w-xl leading-relaxed text-krem/90">{event.tagline ?? BRAND.tagline}</p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-krem/85">
            <VotingStatusBadge state={state} className="bg-white/15 text-krem" />
            {event.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4 text-emas" aria-hidden /> {event.location}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4 text-emas" aria-hidden /> Voting ditutup{" "}
              {formatDateTime(event.end_at)}
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              variant="accent"
              className="rounded-full px-7 shadow-[0_4px_0_var(--emas-tua)] hover:bg-emas"
            >
              <Link href="/kandidat">
                <Vote aria-hidden /> Vote Sekarang
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-2 border-emas bg-transparent px-7 text-krem hover:bg-white/10 hover:text-emas"
            >
              <Link href="/toko">
                <ShoppingBag aria-hidden /> Beli Tiket &amp; Ballot
              </Link>
            </Button>
          </div>
          {state !== "closed" && (
            <div className="mt-3 space-y-2">
              <p className="text-sm font-medium text-krem/80">
                {state === "open" ? "Voting ditutup dalam" : "Voting dibuka dalam"}
              </p>
              <Countdown
                endAt={state === "open" ? event.end_at : event.start_at}
                className="justify-center"
              />
            </div>
          )}
        </div>
      </section>
      <div className="tumpal tumpal-flip" aria-hidden />

      {/* Cara kerja */}
      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="cara-vote">
        <div className="mb-8 text-center">
          <h2 id="cara-vote" className="text-2xl font-bold text-marun sm:text-[32px] dark:text-emas">
            Cara Mendapatkan Suara
          </h2>
          <p className="mt-1.5 ornamen" aria-hidden>
            ◆ ❖ ◆
          </p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="flex gap-4 rounded-2xl border bg-card p-5 shadow-[0_6px_18px_rgba(90,58,34,0.08)]"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-marun text-emas">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wider text-emas-tua uppercase">
                  Langkah {i + 1}
                </p>
                <h3 className="font-semibold text-marun dark:text-krem">{title}</h3>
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
            <h2 className="flex items-center gap-2 text-xl font-bold text-marun sm:text-2xl dark:text-emas">
              <Trophy className="size-6 text-emas-tua" aria-hidden /> Klasemen sementara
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
        <aside className="space-y-3 rounded-2xl border-2 border-emas/60 bg-secondary p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-marun dark:text-emas">Tentang Festival</h2>
          <p className="leading-relaxed text-muted-foreground">{event.description}</p>
          <Button asChild variant="link" className="px-0">
            <Link href="/kandidat">
              Kenali {candidates.length} delegasi <ArrowRight aria-hidden />
            </Link>
          </Button>
        </aside>
      </section>
    </>
  );
}
