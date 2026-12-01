"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_LINKS, isActive } from "./nav-links";

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
      {NAV_LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className={cn(
            "rounded-full px-3 py-2 text-sm font-medium text-krem/80 transition-colors hover:text-emas",
            isActive(pathname, href) && "bg-white/10 text-emas",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
