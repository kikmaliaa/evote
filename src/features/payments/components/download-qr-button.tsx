"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DownloadQrButton({ svg, filename }: { svg: string; filename: string }) {
  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      className="w-full"
      onClick={() => {
        const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: filename });
        a.click();
        URL.revokeObjectURL(url);
      }}
    >
      <Download aria-hidden /> Download QRIS
    </Button>
  );
}
