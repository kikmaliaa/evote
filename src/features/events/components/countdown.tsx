"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function diff(target: number, now: number) {
  const s = Math.max(0, Math.floor((target - now) / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
    done: s === 0,
  };
}

/** Hitung mundur penutupan voting. Dirender setelah mount untuk menghindari hydration mismatch. */
export function Countdown({ endAt, className }: { endAt: string; className?: string }) {
  const target = new Date(endAt).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const t = now === null ? null : diff(target, now);
  const units = [
    { label: "Hari", value: t?.d },
    { label: "Jam", value: t?.h },
    { label: "Menit", value: t?.m },
    { label: "Detik", value: t?.s },
  ];

  if (t?.done) return <p className={cn("font-semibold", className)}>Voting telah ditutup</p>;

  return (
    <div className={cn("flex gap-2", className)} role="timer" aria-live="off" aria-label="Sisa waktu voting">
      {units.map((u) => (
        <div key={u.label} className="min-w-16 rounded-lg bg-black/30 px-3 py-2 text-center backdrop-blur">
          <div className="text-2xl font-bold tabular-nums">
            {u.value === undefined ? "--" : String(u.value).padStart(2, "0")}
          </div>
          <div className="text-[11px] tracking-wide uppercase opacity-80">{u.label}</div>
        </div>
      ))}
    </div>
  );
}
