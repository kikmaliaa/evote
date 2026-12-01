import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/features/admin/guard";
import { AdminNav } from "@/features/admin/components/admin-nav";
import { FlashToast } from "@/features/admin/components/flash-toast";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin SuaraNusa" },
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[200px_1fr] md:py-8">
        <aside className="min-w-0 md:sticky md:top-24 md:h-fit">
          <p className="mb-3 hidden text-xs font-semibold tracking-wider text-muted-foreground uppercase md:block">
            Admin
          </p>
          <AdminNav />
        </aside>
        <main id="konten" className="min-w-0 space-y-6">
          {children}
        </main>
      </div>
      <Suspense>
        <FlashToast />
      </Suspense>
    </div>
  );
}
