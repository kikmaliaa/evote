import Image from "next/image";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

/** Logo mark gunungan + wordmark "Suara" "Nusa". `tone` menyesuaikan warna latar. */
export function BrandLogo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image src="/logo-mark.svg" alt="" width={38} height={38} priority className="size-9 sm:size-10" />
      <span
        className={cn(
          "font-serif text-xl font-bold tracking-wide sm:text-[22px]",
          tone === "dark" ? "text-krem" : "text-marun",
        )}
      >
        Suara<span className={tone === "dark" ? "text-emas" : "text-emas-tua"}>Nusa</span>
        <span className="sr-only"> · {BRAND.tagline}</span>
      </span>
    </span>
  );
}
