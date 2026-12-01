import Link from "next/link";
import { Lock, ShoppingBag, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VotingState } from "@/features/events/utils";

/**
 * Tombol aksi vote di halaman detail. State:
 *  - voting tutup/belum buka -> terkunci
 *  - belum login             -> ke login (kembali ke halaman ini)
 *  - saldo 0                 -> ke toko
 *  - saldo > 0               -> dialog vote (Tahap 4)
 */
export function VoteCta({
  votingState,
  isLoggedIn,
  balance,
  candidatePath,
}: {
  votingState: VotingState;
  isLoggedIn: boolean;
  balance: number;
  candidatePath: string;
}) {
  if (votingState !== "open") {
    return (
      <Button size="lg" disabled className="flex-1">
        <Lock aria-hidden /> {votingState === "closed" ? "Voting ditutup" : "Voting belum dibuka"}
      </Button>
    );
  }
  if (!isLoggedIn) {
    return (
      <Button asChild size="lg" className="flex-1">
        <Link href={`/login?next=${encodeURIComponent(candidatePath)}`}>
          <Vote aria-hidden /> Masuk untuk Vote
        </Link>
      </Button>
    );
  }
  if (balance <= 0) {
    return (
      <Button asChild size="lg" variant="accent" className="flex-1">
        <Link href="/toko">
          <ShoppingBag aria-hidden /> Beli Vote untuk Mendukung
        </Link>
      </Button>
    );
  }
  // Tahap 4: diganti <VoteDialog />
  return (
    <Button size="lg" className="flex-1" disabled title="Proses vote dibuat di Tahap 4">
      <Vote aria-hidden /> Vote ({balance} tersedia)
    </Button>
  );
}
