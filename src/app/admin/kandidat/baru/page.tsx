import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { adminListCandidates } from "@/features/admin/queries";
import { CandidateForm } from "@/features/admin/components/candidate-form";

export const metadata: Metadata = { title: "Tambah kandidat" };

export default async function NewCandidatePage() {
  const event = await getCurrentEvent();
  const list = event ? await adminListCandidates(event.id) : [];
  const nextNumber = list.reduce((m, c) => Math.max(m, c.number), 0) + 1;
  return (
    <>
      <PageHeader title="Tambah kandidat" />
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <CandidateForm nextNumber={nextNumber} />
      </div>
    </>
  );
}
