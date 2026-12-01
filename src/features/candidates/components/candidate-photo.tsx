"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { initials } from "../utils";

/** Foto kandidat dengan fallback inisial jika URL kosong / gagal dimuat. */
export function CandidatePhoto({
  src,
  name,
  sizes,
  priority,
  className,
  initialsClassName = "text-3xl",
}: {
  src: string | null;
  name: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  initialsClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-gradient-to-br from-primary/20 to-accent/30", className)}>
      {src && !failed ? (
        <Image
          src={src}
          alt={`Foto ${name}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className={cn("absolute inset-0 grid place-items-center font-bold text-primary", initialsClassName)}
          aria-label={name}
        >
          {initials(name)}
        </span>
      )}
    </div>
  );
}
