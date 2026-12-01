"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Selama order pending, refresh data server tiap 3 detik (maks 2 menit) agar status ter-update otomatis. */
export function PendingPoller() {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const id = setInterval(() => {
      if (++n > 40) return clearInterval(id);
      router.refresh();
    }, 3000);
    return () => clearInterval(id);
  }, [router]);
  return null;
}
