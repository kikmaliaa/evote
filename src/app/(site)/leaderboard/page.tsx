import type { Metadata } from "next";
import { CalendarX, Trophy } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { getVotingState } from "@/features/events/utils";
import { VotingStatusBadge } from "@/features/events/components/voting-status-badge";
import { listCandidates } from "@/features/candidates/queries";
import { LiveLeaderboard } from "@/features/candidates/components/live-leaderboard";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Klasemen perolehan suara secara real-time.",
};
export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const event = await getCurrentEvent();
  const candidates = event ? await listCandidates(event.id) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <PageHeader title="Leaderboard" description="Perolehan suara diperbarui otomatis tanpa refresh.">
        {event && <VotingStatusBadge state={getVotingState(event)} />}
      </PageHeader>
      {!event ? (
        <EmptyState icon={CalendarX} title="Belum ada event aktif" />
      ) : candidates.length === 0 ? (
        <EmptyState icon={Trophy} title="Belum ada kandidat" />
      ) : (
        <LiveLeaderboard eventId={event.id} initial={candidates} />
      )}
    </div>
  );
}
