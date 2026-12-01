"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <EmptyState
        icon={AlertTriangle}
        title="Terjadi kesalahan"
        description="Gagal memuat halaman. Periksa koneksi internet Anda lalu coba lagi."
        action={<Button onClick={reset}>Coba lagi</Button>}
      />
    </div>
  );
}
