"use client";

import Link from "next/link";
import { Crown, Medal } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Candidate } from "@/types";
import { useLiveCandidates } from "../use-live-candidates";
import { percentOf, rankCandidates, totalVotes } from "../utils";
import { CandidatePhoto } from "./candidate-photo";
import { LiveIndicator } from "./live-indicator";

const RANK_STYLE = [
  "bg-accent text-accent-foreground",
  "bg-slate-300 text-slate-800",
  "bg-orange-300 text-orange-900",
];

export function LiveLeaderboard({
  eventId,
  initial,
  limit,
}: {
  eventId: string;
  initial: Candidate[];
  /** Tampilkan N teratas saja (versi ringkas untuk landing page) */
  limit?: number;
}) {
  const { candidates, status, lastChangedId } = useLiveCandidates(eventId, initial);
  const ranked = rankCandidates(candidates);
  const total = totalVotes(candidates);
  const rows = limit ? ranked.slice(0, limit) : ranked;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <p className="text-muted-foreground">
          Total suara: <b className="text-foreground tabular-nums">{formatNumber(total)}</b>
        </p>
        <LiveIndicator status={status} />
      </div>

      <ol className="space-y-2.5">
        {rows.map((c, i) => {
          const pct = percentOf(c.vote_count, total);
          // Mahkota/medali hanya untuk kandidat yang sudah punya suara
          const podium = c.vote_count > 0 && i < 3;
          return (
            <li key={c.id}>
              <Link
                href={`/kandidat/${c.slug}`}
                className={cn(
                  "flex items-center gap-3 rounded-xl border bg-card p-3 transition-all hover:shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                  c.id === lastChangedId && "border-accent bg-accent/10",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold",
                    (podium && RANK_STYLE[i]) || "bg-secondary text-secondary-foreground",
                  )}
                  aria-label={`Peringkat ${i + 1}`}
                >
                  {podium && i === 0 ? (
                    <Crown className="size-4" aria-hidden />
                  ) : podium ? (
                    <Medal className="size-4" aria-hidden />
                  ) : (
                    i + 1
                  )}
                </span>
                <CandidatePhoto
                  src={c.photo_url}
                  name={c.name}
                  sizes="48px"
                  className="size-12 shrink-0 rounded-lg"
                  initialsClassName="text-base"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate font-semibold">
                      <span className="text-muted-foreground">#{c.number}</span> {c.name}
                    </p>
                    <p className="shrink-0 text-sm font-bold tabular-nums">
                      {formatNumber(c.vote_count)}
                      <span className="ml-1 font-normal text-muted-foreground">({pct}%)</span>
                    </p>
                  </div>
                  <Progress
                    value={pct}
                    aria-label={`${c.name}: ${pct}% suara`}
                    indicatorClassName={podium && i === 0 ? "bg-accent" : undefined}
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
