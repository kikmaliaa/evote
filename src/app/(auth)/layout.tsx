import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/lib/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="tumpal" aria-hidden />
      <main className="flex flex-1 items-center justify-center bg-kawung px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <div className="rounded-2xl border-2 border-emas bg-card p-6 shadow-xl sm:p-8">
            <Link href="/" className="mx-auto mb-6 block w-fit" aria-label={`${BRAND.name}, ke beranda`}>
              <Image
                src="/logo.svg"
                alt={`${BRAND.name}: National Youth Culture Vote`}
                width={280}
                height={70}
                priority
              />
            </Link>
            {children}
          </div>
          <p className="text-center font-serif text-sm font-semibold text-emas">{BRAND.tagline}</p>
        </div>
      </main>
      <div className="tumpal tumpal-flip" aria-hidden />
    </div>
  );
}
