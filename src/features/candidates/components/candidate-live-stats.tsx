"use client";

import { formatNumber } from "@/lib/format";
import type { Candidate } from "@/types";
import { useLiveCandidates } from "../use-live-candidates";
import { percentOf, rankCandidates, totalVotes } from "../utils";
import { LiveIndicator } from "./live-indicator";

/** Statistik live di halaman detail: butuh semua kandidat untuk hitung peringkat & persentase. */
export function CandidateLiveStats({
  eventId,
  candidateId,
  all,
}: {
  eventId: string;
  candidateId: string;
  all: Candidate[];
}) {
  const { candidates, status } = useLiveCandidates(eventId, all);
  const ranked = rankCandidates(candidates);
  const idx = ranked.findIndex((c) => c.id === candidateId);
  const me = ranked[idx];
  if (!me) return null;

  const stats = [
    { label: "Total suara", value: formatNumber(me.vote_count) },
    { label: "Peringkat", value: me.vote_count > 0 ? `#${idx + 1} dari ${ranked.length}` : "–" },
    { label: "Porsi suara", value: `${percentOf(me.vote_count, totalVotes(candidates))}%` },
  ];

  return (
    <div className="space-y-2">
      <LiveIndicator status={status} />
      <dl className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border bg-card p-3 text-center">
            <dt className="text-xs text-muted-foreground">{s.label}</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
