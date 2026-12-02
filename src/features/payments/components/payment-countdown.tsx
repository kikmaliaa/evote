"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

/** "Bayar dalam HH:MM:SS". Saat habis, refresh: server menandai pesanan kedaluwarsa & mengalihkan. */
export function PaymentCountdown({ deadline }: { deadline: string }) {
  const router = useRouter();
  const target = new Date(deadline).getTime();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  useEffect(() => {
    if (left === 0) {
      const id = setTimeout(() => router.refresh(), 1500);
      return () => clearTimeout(id);
    }
  }, [left, router]);

  const text =
    left === null
      ? "--:--:--"
      : `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 bg-muted py-2 text-sm font-semibold",
        left !== null && left < 300 && "bg-destructive/10 text-destructive",
      )}
      role="timer"
      aria-live="off"
    >
      {left === 0 ? (
        "Waktu pembayaran habis"
      ) : (
        <>
          Bayar dalam <span className="font-mono tabular-nums">{text}</span>
        </>
      )}
    </div>
  );
}
