import type { Metadata } from "next";
import Link from "next/link";
import { Eye, EyeOff, Pencil, Plus, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { adminListCandidates } from "@/features/admin/queries";
import { deleteCandidate, toggleActive } from "@/features/admin/actions";
import { ConfirmSubmitButton, SubmitButton } from "@/features/admin/components/submit-button";
import { CandidatePhoto } from "@/features/candidates/components/candidate-photo";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Kandidat" };

export default async function AdminCandidatesPage() {
  const event = await getCurrentEvent();
  const candidates = event ? await adminListCandidates(event.id) : [];

  return (
    <>
      <PageHeader title="Kandidat" description={`${candidates.length} kandidat`}>
        <Button asChild>
          <Link href="/admin/kandidat/baru">
            <Plus aria-hidden /> Tambah kandidat
          </Link>
        </Button>
      </PageHeader>

      {candidates.length === 0 ? (
        <EmptyState icon={Users} title="Belum ada kandidat" />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {candidates.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <CandidatePhoto
                src={c.photo_url}
                name={c.name}
                sizes="48px"
                className="size-12 shrink-0 rounded-lg"
                initialsClassName="text-base"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  <span className="text-muted-foreground">#{c.number}</span> {c.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {[c.origin, c.category].filter(Boolean).join(" · ")} · /{c.slug}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!c.is_active && <Badge variant="secondary">Nonaktif</Badge>}
                <span className="w-20 text-right text-sm font-bold tabular-nums">
                  {formatNumber(c.vote_count)} vote
                </span>
                <Button asChild variant="ghost" size="icon" aria-label={`Edit ${c.name}`}>
                  <Link href={`/admin/kandidat/${c.id}`}>
                    <Pencil aria-hidden />
                  </Link>
                </Button>
                <form action={toggleActive.bind(null, "candidates", c.id, !c.is_active)}>
                  <SubmitButton
                    variant="ghost"
                    size="icon"
                    aria-label={c.is_active ? `Nonaktifkan ${c.name}` : `Aktifkan ${c.name}`}
                  >
                    {c.is_active ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                  </SubmitButton>
                </form>
                <form action={deleteCandidate.bind(null, c.id)}>
                  <ConfirmSubmitButton
                    variant="ghost"
                    size="icon"
                    confirm={`Hapus ${c.name}?`}
                    aria-label={`Hapus ${c.name}`}
                  >
                    <Trash2 className="text-destructive" aria-hidden />
                  </ConfirmSubmitButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
