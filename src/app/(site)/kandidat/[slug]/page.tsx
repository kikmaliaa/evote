import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/features/auth/queries";
import { getCurrentEvent } from "@/features/events/queries";
import { getVotingState } from "@/features/events/utils";
import { VotingStatusBadge } from "@/features/events/components/voting-status-badge";
import { getCandidateBySlug, listCandidates } from "@/features/candidates/queries";
import { CandidatePhoto } from "@/features/candidates/components/candidate-photo";
import { CandidateLiveStats } from "@/features/candidates/components/candidate-live-stats";
import { ShareButton } from "@/features/candidates/components/share-button";
import { VoteCta } from "@/features/voting/components/vote-cta";
import { getWalletBalance } from "@/features/wallet/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

/** Open Graph: link kandidat yang dibagikan ke WhatsApp/IG/X tampil dengan foto & ajakan vote. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getCurrentEvent();
  const c = event ? await getCandidateBySlug(event.id, slug) : null;
  if (!event || !c) return { title: "Kandidat tidak ditemukan" };

  // Platform sosmed tidak merender SVG: pakai versi PNG untuk preview link.
  const ogImage = c.photo_url?.endsWith(".svg") ? c.photo_url.replace(/\.svg$/, ".png") : c.photo_url;
  const title = `Dukung ${c.name} (No. ${c.number})`;
  const description =
    `Vote ${c.name} dari ${c.origin ?? "Indonesia"} di ${event.name}! ${c.description ?? ""}`.trim();
  return {
    title,
    description,
    alternates: { canonical: `/kandidat/${c.slug}` },
    openGraph: {
      title,
      description,
      type: "profile",
      images: ogImage ? [{ url: ogImage, alt: c.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function CandidateDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await getCurrentEvent();
  if (!event) notFound();

  const [candidate, all, user] = await Promise.all([
    getCandidateBySlug(event.id, slug),
    listCandidates(event.id),
    getCurrentUser(),
  ]);
  if (!candidate) notFound();

  const balance = user ? await getWalletBalance(event.id, user.id) : 0;
  const state = getVotingState(event);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <Link
        href="/kandidat"
        className="mb-5 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Semua kandidat
      </Link>

      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <CandidatePhoto
          src={candidate.photo_url}
          name={candidate.name}
          sizes="(min-width: 768px) 480px, 100vw"
          priority
          framed
          className="aspect-[4/5] max-h-[45dvh] w-full rounded-2xl border-2 border-emas/60 shadow-md md:max-h-none"
        />

        <div className="flex flex-col gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">No. {candidate.number}</Badge>
              {candidate.category && <Badge variant="secondary">{candidate.category}</Badge>}
              <VotingStatusBadge state={state} />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{candidate.name}</h1>
            {candidate.origin && (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="size-4" aria-hidden /> {candidate.origin}
              </p>
            )}
          </div>

          <CandidateLiveStats eventId={event.id} candidateId={candidate.id} all={all} />

          {candidate.description && (
            <section className="space-y-2">
              <h2 className="font-semibold">Profil</h2>
              <p className="leading-relaxed text-muted-foreground">{candidate.description}</p>
            </section>
          )}

          <div className="sticky bottom-20 mt-auto flex gap-2 rounded-xl bg-background/90 py-2 backdrop-blur md:static md:bg-transparent md:p-0">
            <VoteCta
              votingState={state}
              isLoggedIn={!!user}
              balance={balance}
              candidatePath={`/kandidat/${candidate.slug}`}
              candidate={{ id: candidate.id, name: candidate.name, number: candidate.number }}
            />
            <ShareButton
              title={`Dukung ${candidate.name}`}
              text={`Yuk vote ${candidate.name} (No. ${candidate.number}) di ${event.name}!`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
