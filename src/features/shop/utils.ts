import type { Product } from "@/types";

export const pricePerVote = (p: Pick<Product, "price" | "bonus_votes">) =>
  p.bonus_votes > 0 ? p.price / p.bonus_votes : Infinity;

/** Info badge untuk paket ballot: id paket termurah per vote & % hemat dibanding paket termahal per vote. */
export function ballotInsights(ballots: Product[]) {
  if (ballots.length === 0)
    return { bestValueId: null as string | null, savingsPct: new Map<string, number>() };
  const base = Math.max(...ballots.map(pricePerVote));
  const best = ballots.reduce((a, b) => (pricePerVote(b) < pricePerVote(a) ? b : a));
  const savingsPct = new Map(ballots.map((b) => [b.id, Math.round((1 - pricePerVote(b) / base) * 100)]));
  return { bestValueId: ballots.length > 1 ? best.id : null, savingsPct };
}
