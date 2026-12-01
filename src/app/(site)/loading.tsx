import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat">
      <Skeleton className="h-[420px] w-full rounded-none" />
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:grid-cols-3">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    </div>
  );
}
