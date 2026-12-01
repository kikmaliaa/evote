import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/features/auth/components/auth-form";
import { getCurrentUser } from "@/features/auth/queries";
import { safeNextPath } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Buat akun" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next: rawNext, error } = await searchParams;
  const next = safeNextPath(rawNext);
  if (await getCurrentUser()) redirect(next);

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-bold text-marun dark:text-emas">Buat akun</h1>
        <p className="text-sm text-muted-foreground">
          Daftar gratis. Hak suara didapat dari pembelian tiket atau paket ballot.
        </p>
      </div>
      <AuthForm mode="register" next={next} oauthError={!!error} />
    </div>
  );
}
