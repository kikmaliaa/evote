import type { EventRow } from "@/types";

export type VotingState = "upcoming" | "open" | "closed";

/** Cerminan fungsi DB is_event_voting_open(): DB tetap sumber kebenaran, ini hanya untuk UI. */
export function getVotingState(
  event: Pick<EventRow, "status" | "start_at" | "end_at">,
  now = Date.now(),
): VotingState {
  if (event.status === "closed" || now >= new Date(event.end_at).getTime()) return "closed";
  if (event.status !== "open" || now < new Date(event.start_at).getTime()) return "upcoming";
  return "open";
}
