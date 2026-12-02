"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SubmitButton({
  children,
  pendingText,
  ...props
}: React.ComponentProps<typeof Button> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-busy={pending} {...props}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {pending && pendingText ? (
        // truncate + min-w-0: teks panjang dipotong "…" alih-alih meluber keluar tombol
        <span className="min-w-0 truncate">{pendingText}</span>
      ) : (
        children
      )}
    </Button>
  );
}

/** Tombol submit dengan konfirmasi browser (untuk aksi destruktif / penting). */
export function ConfirmSubmitButton({
  confirm,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { confirm: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
      {...props}
    >
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}
