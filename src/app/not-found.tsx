import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl items-center px-4">
      <EmptyState
        className="w-full"
        icon={Compass}
        title="Halaman tidak ditemukan"
        description="Halaman yang Anda cari tidak ada atau sudah dipindahkan."
        action={
          <Button asChild>
            <Link href="/">Kembali ke beranda</Link>
          </Button>
        }
      />
    </main>
  );
}
