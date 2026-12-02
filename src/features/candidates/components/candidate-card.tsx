import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Candidate } from "@/types";
import { CandidatePhoto } from "./candidate-photo";

export function CandidateCard({
  candidate,
  rank,
  highlight,
}: {
  candidate: Candidate;
  rank?: number;
  highlight?: boolean;
}) {
  return (
    <Link
      href={`/kandidat/${candidate.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_6px_18px_rgba(90,58,34,0.08)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(90,58,34,0.16)] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        highlight && "ring-2 ring-emas",
      )}
    >
      <div className="relative">
        <CandidatePhoto
          src={candidate.photo_url}
          name={candidate.name}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 50vw"
          framed
          className="aspect-[4/5]"
        />
        <span className="absolute top-3.5 left-3.5 z-10 rounded-full bg-marun-tua/90 px-2.5 py-0.5 text-xs font-bold text-emas shadow">
          No. {candidate.number}
        </span>
        {rank !== undefined && rank <= 3 && candidate.vote_count > 0 && (
          <span className="absolute top-3.5 right-3.5 z-10 rounded-full bg-emas px-2.5 py-0.5 text-xs font-bold text-marun-tua shadow">
            #{rank}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="space-y-1">
          <h3 className="leading-tight font-semibold text-marun dark:text-emas">{candidate.name}</h3>
          {candidate.origin && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{candidate.origin}</span>
            </p>
          )}
        </div>
        {candidate.category && <Badge variant="secondary">{candidate.category}</Badge>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <p className={cn("text-sm tabular-nums transition-colors", highlight && "text-emas-tua")}>
            <b className="text-cokelat dark:text-krem">{formatNumber(candidate.vote_count)}</b>{" "}
            <span className="text-muted-foreground">suara</span>
          </p>
          {/* Tampilan tombol (kartu sudah berupa link ke halaman detail tempat proses vote) */}
          <span className="rounded-full bg-marun px-4 py-1.5 text-sm font-semibold text-krem transition-colors group-hover:bg-marun-tua dark:bg-emas dark:text-marun-tua">
            Vote
          </span>
        </div>
      </div>
    </Link>
  );
}
