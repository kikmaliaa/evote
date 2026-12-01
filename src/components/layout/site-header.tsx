import Link from "next/link";
import { Ticket, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/auth/queries";
import { getCurrentEvent } from "@/features/events/queries";
import { getWalletBalance } from "@/features/wallet/queries";
import { formatNumber } from "@/lib/format";
import { DesktopNav } from "./desktop-nav";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { CartButton } from "@/features/shop/components/cart-button";

export async function SiteHeader() {
  const [user, event] = await Promise.all([getCurrentUser(), getCurrentEvent()]);
  const balance = user && event ? await getWalletBalance(event.id, user.id) : 0;

  return (
    <header className="bg-background/90 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-lg">
            <Vote className="size-5" aria-hidden />
          </span>
          <span className="hidden sm:inline">E-Vote</span>
        </Link>

        <DesktopNav />

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <CartButton />
          {user ? (
            <>
              <Link
                href="/wallet"
                className="bg-secondary text-secondary-foreground hover:bg-secondary/70 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors"
                aria-label={`Saldo vote: ${balance}`}
              >
                <Ticket className="text-primary size-4" aria-hidden />
                {formatNumber(balance)} <span className="hidden font-normal sm:inline">vote</span>
              </Link>
              <UserMenu user={user} />
            </>
          ) : (
            <Button asChild size="sm">
              <Link href="/login">Masuk</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
