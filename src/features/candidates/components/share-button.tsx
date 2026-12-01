"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareButton({ title, text }: { title: string; text: string }) {
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        /* user membatalkan */
      }
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast.success("Link kandidat disalin. Bagikan ke teman-temanmu!");
  }

  return (
    <Button variant="outline" size="lg" onClick={share}>
      <Share2 aria-hidden /> Bagikan
    </Button>
  );
}
