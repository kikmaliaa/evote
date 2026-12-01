import type { Candidate } from "@/types";

/** Urutkan berdasarkan vote terbanyak; seri -> nomor urut kecil duluan. */
export function rankCandidates<T extends Pick<Candidate, "vote_count" | "number">>(list: T[]): T[] {
  return [...list].sort((a, b) => b.vote_count - a.vote_count || a.number - b.number);
}

export function totalVotes(list: Pick<Candidate, "vote_count">[]) {
  return list.reduce((sum, c) => sum + c.vote_count, 0);
}

export function percentOf(part: number, total: number) {
  return total === 0 ? 0 : Math.round((part / total) * 1000) / 10;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
