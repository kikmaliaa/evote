"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";
import type { Candidate } from "@/types";
import { useLiveCandidates } from "../use-live-candidates";
import { rankCandidates } from "../utils";
import { CandidateCard } from "./candidate-card";

type Sort = "number" | "votes";

export function CandidateExplorer({ eventId, initial }: { eventId: string; initial: Candidate[] }) {
  const { candidates, lastChangedId } = useLiveCandidates(eventId, initial);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("Semua");
  const [sort, setSort] = useState<Sort>("number");

  const categories = useMemo(
    () => [
      "Semua",
      ...Array.from(new Set(candidates.map((c) => c.category).filter(Boolean) as string[])).sort(),
    ],
    [candidates],
  );

  const rankById = useMemo(
    () => new Map(rankCandidates(candidates).map((c, i) => [c.id, i + 1])),
    [candidates],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = candidates.filter(
      (c) =>
        (category === "Semua" || c.category === category) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          (c.origin ?? "").toLowerCase().includes(q) ||
          String(c.number) === q),
    );
    return sort === "votes" ? rankCandidates(filtered) : [...filtered].sort((a, b) => a.number - b.number);
  }, [candidates, query, category, sort]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            placeholder="Cari nama, asal, atau nomor urut…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            aria-label="Cari kandidat"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filter kategori" className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                  category === c ? "border-primary bg-primary text-primary-foreground" : "hover:bg-secondary",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="sort">
            Urutkan
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-9 rounded-md border bg-background px-2 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <option value="number">Nomor urut</option>
            <option value="votes">Vote terbanyak</option>
          </select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Menampilkan {visible.length} dari {candidates.length} kandidat
      </p>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Kandidat tidak ditemukan"
          description="Coba kata kunci lain atau hapus filter kategori."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("Semua");
              }}
            >
              Reset pencarian
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {visible.map((c) => (
            <li key={c.id}>
              <CandidateCard candidate={c} rank={rankById.get(c.id)} highlight={c.id === lastChangedId} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
