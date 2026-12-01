import Link from "next/link";
import { Vote } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="from-primary/10 via-background to-accent/10 flex min-h-dvh items-center justify-center bg-gradient-to-br px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <Link href="/" className="mx-auto flex w-fit items-center gap-2 text-lg font-bold">
          <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-lg">
            <Vote className="size-5" aria-hidden />
          </span>
          E-Vote
        </Link>
        <div className="bg-card rounded-2xl border p-6 shadow-sm sm:p-8">{children}</div>
      </div>
    </main>
  );
}
