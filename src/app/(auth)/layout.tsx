import Link from "next/link";
import { Vote } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2 text-lg font-bold">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Vote className="size-5" aria-hidden />
          </span>
          E-Vote
        </Link>
        <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">{children}</div>
      </div>
    </main>
  );
}
