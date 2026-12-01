import Link from "next/link";
import { UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <EmptyState
        icon={UserX}
        title="Kandidat tidak ditemukan"
        description="Mungkin link-nya salah atau kandidat sudah tidak aktif."
        action={
          <Button asChild>
            <Link href="/kandidat">Lihat semua kandidat</Link>
          </Button>
        }
      />
    </div>
  );
}
