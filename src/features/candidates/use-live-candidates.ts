"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Candidate } from "@/types";

export type LiveStatus = "connecting" | "live" | "offline";

/**
 * Data kandidat yang ter-update real-time via Supabase Realtime (postgres_changes).
 * Server merender data awal (SEO + tanpa loading), lalu hook ini men-subscribe perubahan vote_count.
 */
export function useLiveCandidates(eventId: string, initial: Candidate[]) {
  const [candidates, setCandidates] = useState(initial);
  const [status, setStatus] = useState<LiveStatus>("connecting");
  const [lastChangedId, setLastChangedId] = useState<string | null>(null);

  useEffect(() => {
    setCandidates(initial);
  }, [initial]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`candidates:${eventId}`)
      .on<Candidate>(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "candidates", filter: `event_id=eq.${eventId}` },
        (payload) => {
          const next = payload.new;
          setCandidates((prev) => prev.map((c) => (c.id === next.id ? { ...c, ...next } : c)));
          setLastChangedId(next.id);
        },
      )
      .subscribe((s) => {
        if (s === "SUBSCRIBED") setStatus("live");
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") setStatus("offline");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [eventId]);

  // Efek "flash" pada kartu yang baru berubah
  useEffect(() => {
    if (!lastChangedId) return;
    const t = setTimeout(() => setLastChangedId(null), 1500);
    return () => clearTimeout(t);
  }, [lastChangedId]);

  return { candidates, status, lastChangedId };
}
