"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCartCount } from "../cart-store";

export function CartButton() {
  const count = useCartCount();
  return (
    <Link
      href="/keranjang"
      className="relative grid size-10 place-items-center rounded-md text-krem transition-colors hover:bg-white/10 hover:text-emas focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      aria-label={count > 0 ? `Keranjang, ${count} item` : "Keranjang"}
    >
      <ShoppingCart className="size-5" aria-hidden />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
