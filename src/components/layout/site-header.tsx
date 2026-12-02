import Link from "next/link";
import { Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/auth/queries";
import { getCurrentEvent } from "@/features/events/queries";
import { getWalletBalance } from "@/features/wallet/queries";
import { formatNumber } from "@/lib/format";
import { BrandLogo } from "./brand-logo";
import { DesktopNav } from "./desktop-nav";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { CartButton } from "@/features/shop/components/cart-button";

export async function SiteHeader() {
  const [user, event] = await Promise.all([getCurrentUser(), getCurrentEvent()]);
  const balance = user && event ? await getWalletBalance(event.id, user.id) : 0;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-emas bg-marun-tua text-krem shadow-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" aria-label="SuaraNusa, ke beranda" className="rounded-md">
          <BrandLogo />
        </Link>

        <DesktopNav />

        <div className="ml-auto flex items-center gap-2">
          {/* Saat login, di HP pindah ke menu avatar supaya header tidak bertabrakan */}
          <ThemeToggle className={user ? "hidden sm:inline-flex" : undefined} />
          <CartButton />
          {user ? (
            <>
              <Link
                href="/wallet"
                className="flex items-center gap-1.5 rounded-full border border-emas/50 bg-white/10 px-3 py-1.5 text-sm font-semibold text-krem transition-colors hover:bg-white/20"
                aria-label={`Saldo suara: ${balance}`}
              >
                <Ticket className="size-4 text-emas" aria-hidden />
                {formatNumber(balance)} <span className="hidden font-normal sm:inline">suara</span>
              </Link>
              <UserMenu user={user} />
            </>
          ) : (
            <Button asChild size="sm" variant="accent" className="rounded-full px-4">
              <Link href="/login">Masuk</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
