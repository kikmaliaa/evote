import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8" aria-busy="true" aria-label="Memuat wallet">
      <Skeleton className="h-52 rounded-2xl" />
      <Skeleton className="h-11 w-72 max-w-full" />
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-16 rounded-xl" />
      ))}
    </div>
  );
}
