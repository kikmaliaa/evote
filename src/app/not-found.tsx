import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileNav } from "@/components/layout/mobile-nav";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col pb-16 md:pb-0">
      <SiteHeader />
      <main id="konten" className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-16">
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-marun text-emas">
            <Compass className="size-7" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold text-marun dark:text-emas">Halaman Tidak Ditemukan</h1>
          <p className="ornamen" aria-hidden>
            ◆ ❖ ◆
          </p>
          <p className="text-muted-foreground">
            Halaman yang kamu cari tidak ada atau sudah dipindahkan. Yuk kembali dukung delegasi budaya
            favoritmu.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href="/">Ke beranda</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/kandidat">Lihat kandidat</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
      <MobileNav />
    </div>
  );
}
