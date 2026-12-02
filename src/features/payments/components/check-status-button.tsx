"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/**
 * Seperti tombol "Check status" di gateway: muat ulang data dari server. Jika sudah lunas, server
 * mengalihkan ke halaman status (komponen ini ter-unmount sehingga toast "belum masuk" dibatalkan).
 */
export function CheckStatusButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Button
      type="button"
      size="lg"
      className="w-full bg-marun-tua text-krem hover:bg-marun-tua/90 dark:bg-emas dark:text-marun-tua"
      disabled={pending}
      onClick={() =>
        start(() => {
          router.refresh();
          clearTimeout(timer.current);
          timer.current = setTimeout(
            () => toast.info("Belum ada pembayaran masuk. Selesaikan scan QR terlebih dahulu."),
            1200,
          );
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : <RefreshCw aria-hidden />} Cek status
    </Button>
  );
}
