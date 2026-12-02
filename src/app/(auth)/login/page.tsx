import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/features/auth/components/auth-form";
import { getCurrentUser } from "@/features/auth/queries";
import { safeNextPath } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Masuk" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; keluar?: string }>;
}) {
  const { next: rawNext, error, keluar } = await searchParams;
  const next = safeNextPath(rawNext);
  if (await getCurrentUser()) redirect(next);

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold text-marun dark:text-emas">Masuk</h1>
        <p className="text-sm text-muted-foreground">
          Masuk untuk membeli suara dan mendukung delegasi budaya favoritmu.
        </p>
      </div>
      <AuthForm mode="login" next={next} oauthError={!!error} loggedOut={!!keluar} />
    </div>
  );
}
