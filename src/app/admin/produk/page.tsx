import type { Metadata } from "next";
import Link from "next/link";
import { Eye, EyeOff, Package, Pencil, Plus, Ticket, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { adminListProducts } from "@/features/admin/queries";
import { deleteProduct, toggleActive } from "@/features/admin/actions";
import { ConfirmSubmitButton, SubmitButton } from "@/features/admin/components/submit-button";
import { pricePerVote } from "@/features/shop/utils";
import { formatNumber, formatRupiah } from "@/lib/format";
import type { Product } from "@/types";

export const metadata: Metadata = { title: "Produk & Ballot" };

function Section({
  title,
  icon: Icon,
  items,
  type,
}: {
  title: string;
  icon: typeof Package;
  items: Product[];
  type: "ballot" | "product";
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <Icon className="size-5 text-primary" aria-hidden /> {title}
        </h2>
        <Button asChild size="sm" variant="outline">
          <Link href={`/admin/produk/baru?type=${type}`}>
            <Plus aria-hidden /> Tambah
          </Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={Icon} title="Belum ada item" />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {items.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatRupiah(p.price)} · +{formatNumber(p.bonus_votes)} vote
                  {p.bonus_votes > 0 && ` · ${formatRupiah(Math.round(pricePerVote(p)))}/vote`}
                  {p.stock !== null && ` · stok ${formatNumber(p.stock)}`}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {!p.is_active && <Badge variant="secondary">Nonaktif</Badge>}
                <Button asChild variant="ghost" size="icon" aria-label={`Edit ${p.name}`}>
                  <Link href={`/admin/produk/${p.id}`}>
                    <Pencil aria-hidden />
                  </Link>
                </Button>
                <form action={toggleActive.bind(null, "products", p.id, !p.is_active)}>
                  <SubmitButton
                    variant="ghost"
                    size="icon"
                    aria-label={p.is_active ? `Nonaktifkan ${p.name}` : `Aktifkan ${p.name}`}
                  >
                    {p.is_active ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                  </SubmitButton>
                </form>
                <form action={deleteProduct.bind(null, p.id)}>
                  <ConfirmSubmitButton
                    variant="ghost"
                    size="icon"
                    confirm={`Hapus ${p.name}?`}
                    aria-label={`Hapus ${p.name}`}
                  >
                    <Trash2 className="text-destructive" aria-hidden />
                  </ConfirmSubmitButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function AdminProductsPage() {
  const event = await getCurrentEvent();
  const all = event ? await adminListProducts(event.id) : [];
  return (
    <>
      <PageHeader
        title="Produk & Ballot"
        description="Harga & jumlah vote disimpan di database, bukan di browser."
      />
      <Section
        title="Paket Ballot"
        icon={Package}
        type="ballot"
        items={all.filter((p) => p.type === "ballot")}
      />
      <Section
        title="Produk (tiket/merch)"
        icon={Ticket}
        type="product"
        items={all.filter((p) => p.type === "product")}
      />
    </>
  );
}
