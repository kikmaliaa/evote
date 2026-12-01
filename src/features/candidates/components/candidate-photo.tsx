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
  framed = false,
}: {
  src: string | null;
  name: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  initialsClassName?: string;
  /** Bingkai garis emas di dalam foto + latar kawung (kartu kandidat) */
  framed?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={cn(
        "relative overflow-hidden",
        framed ? "frame-emas bg-kawung" : "bg-gradient-to-br from-marun/20 to-emas/30",
        className,
      )}
    >
      {src && !failed ? (
        <Image
          src={src}
          alt={`Foto ${name}`}
          fill
          sizes={sizes}
          priority={priority}
          // SVG (ilustrasi lokal) tidak perlu dioptimasi & ditolak optimizer Next secara default
          unoptimized={src.endsWith(".svg")}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className={cn(
            "absolute inset-0 grid place-items-center font-serif font-bold",
            framed ? "text-emas" : "text-marun",
            initialsClassName,
          )}
          aria-label={name}
        >
          {initials(name)}
        </span>
      )}
    </div>
  );
}
