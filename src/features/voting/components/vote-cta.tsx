import Link from "next/link";
import { Lock, ShoppingBag, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VotingState } from "@/features/events/utils";
import { VoteDialog } from "./vote-dialog";

/**
 * Tombol aksi vote di halaman detail. State:
 *  - voting tutup/belum buka -> terkunci
 *  - belum login             -> ke login (kembali ke halaman ini)
 *  - saldo 0                 -> ke toko
 *  - saldo > 0               -> dialog vote
 */
export function VoteCta({
  votingState,
  isLoggedIn,
  balance,
  candidatePath,
  candidate,
}: {
  votingState: VotingState;
  isLoggedIn: boolean;
  balance: number;
  candidatePath: string;
  candidate: { id: string; name: string; number: number };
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
          <ShoppingBag aria-hidden /> Beli Suara untuk Mendukung
        </Link>
      </Button>
    );
  }
  return <VoteDialog candidate={candidate} balance={balance} />;
}
