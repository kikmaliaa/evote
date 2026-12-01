import { cn } from "@/lib/utils";
import type { LiveStatus } from "../use-live-candidates";

export function LiveIndicator({ status, className }: { status: LiveStatus; className?: string }) {
  const label = status === "live" ? "Live" : status === "connecting" ? "Menghubungkan…" : "Offline";
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", className)}
      aria-live="polite"
    >
      <span className="relative flex size-2.5">
        {status === "live" && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />
        )}
        <span
          className={cn(
            "relative inline-flex size-2.5 rounded-full",
            status === "live" ? "bg-success" : status === "connecting" ? "bg-warning" : "bg-muted-foreground",
          )}
        />
      </span>
      {label}
    </span>
  );
}
