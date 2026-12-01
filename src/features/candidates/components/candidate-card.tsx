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
        "group bg-card focus-visible:ring-ring/50 flex flex-col overflow-hidden rounded-xl border shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-[3px] focus-visible:outline-none",
        highlight && "ring-accent ring-2",
      )}
    >
      <div className="relative">
        <CandidatePhoto
          src={candidate.photo_url}
          name={candidate.name}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 50vw"
          className="aspect-[4/5] transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="bg-background/90 absolute top-2 left-2 rounded-md px-2 py-0.5 text-xs font-bold shadow">
          No. {candidate.number}
        </span>
        {rank !== undefined && rank <= 3 && (
          <span className="bg-accent text-accent-foreground absolute top-2 right-2 rounded-md px-2 py-0.5 text-xs font-bold shadow">
            #{rank}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="space-y-1">
          <h3 className="leading-tight font-semibold">{candidate.name}</h3>
          {candidate.origin && (
            <p className="text-muted-foreground flex items-center gap-1 text-xs">
              <MapPin className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{candidate.origin}</span>
            </p>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2">
          {candidate.category && <Badge variant="secondary">{candidate.category}</Badge>}
          <p
            className={cn(
              "text-primary ml-auto text-sm font-bold tabular-nums transition-colors",
              highlight && "text-accent-foreground",
            )}
          >
            {formatNumber(candidate.vote_count)}{" "}
            <span className="text-muted-foreground font-normal">vote</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
