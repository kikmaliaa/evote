import type { Metadata } from "next";
import { CalendarX, Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { listCandidates } from "@/features/candidates/queries";
import { CandidateExplorer } from "@/features/candidates/components/candidate-explorer";

export const metadata: Metadata = {
  title: "Kandidat",
  description: "Kenali para finalis dan dukung favoritmu.",
};
export const dynamic = "force-dynamic";

export default async function CandidatesPage() {
  const event = await getCurrentEvent();
  const candidates = event ? await listCandidates(event.id) : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <PageHeader
        title="Para Finalis"
        description={event ? `Dukung finalis favoritmu di ${event.name}.` : undefined}
      />
      {!event ? (
        <EmptyState icon={CalendarX} title="Belum ada event aktif" />
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada kandidat"
          description="Daftar finalis akan diumumkan segera."
        />
      ) : (
        <CandidateExplorer eventId={event.id} initial={candidates} />
      )}
    </div>
  );
}
