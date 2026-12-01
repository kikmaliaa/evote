import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { adminGetCandidate } from "@/features/admin/queries";
import { CandidateForm } from "@/features/admin/components/candidate-form";

export const metadata: Metadata = { title: "Edit kandidat" };

export default async function EditCandidatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const candidate = /^[0-9a-f-]{36}$/i.test(id) ? await adminGetCandidate(id) : null;
  if (!candidate) notFound();
  return (
    <>
      <PageHeader title={`Edit: ${candidate.name}`} />
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <CandidateForm candidate={candidate} />
      </div>
    </>
  );
}
