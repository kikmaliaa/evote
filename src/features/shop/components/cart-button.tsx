"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCartCount } from "../cart-store";

export function CartButton() {
  const count = useCartCount();
  return (
    <Link
      href="/keranjang"
      className="hover:bg-secondary focus-visible:ring-ring/50 relative grid size-10 place-items-center rounded-md transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
      aria-label={count > 0 ? `Keranjang, ${count} item` : "Keranjang"}
    >
      <ShoppingCart className="size-5" aria-hidden />
      {count > 0 && (
        <span className="bg-accent text-accent-foreground absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
