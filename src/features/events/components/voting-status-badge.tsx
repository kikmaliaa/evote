import { Badge } from "@/components/ui/badge";
import type { VotingState } from "../utils";

const MAP: Record<VotingState, { label: string; variant: "success" | "warning" | "destructive" }> = {
  open: { label: "Voting dibuka", variant: "success" },
  upcoming: { label: "Segera dibuka", variant: "warning" },
  closed: { label: "Voting ditutup", variant: "destructive" },
};

export function VotingStatusBadge({ state, className }: { state: VotingState; className?: string }) {
  const { label, variant } = MAP[state];
  return (
    <Badge variant={variant} className={className}>
      {state === "open" && <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden />}
      {label}
    </Badge>
  );
}
