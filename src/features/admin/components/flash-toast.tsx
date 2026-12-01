"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

/** Tampilkan ?msg=... sebagai toast setelah redirect dari server action, lalu bersihkan URL. */
export function FlashToast() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const msg = params.get("msg");

  useEffect(() => {
    if (!msg) return;
    const isError = /tidak bisa|ditolak|gagal|duplikat|dipakai/i.test(msg);
    if (isError) toast.error(msg);
    else toast.success(msg);
    router.replace(pathname, { scroll: false });
  }, [msg, pathname, router]);

  return null;
}
