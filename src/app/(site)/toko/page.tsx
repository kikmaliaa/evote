import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarX, Info, PackageX } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { getVotingState } from "@/features/events/utils";
import { listProducts } from "@/features/shop/queries";
import { ballotInsights } from "@/features/shop/utils";
import { ProductCard } from "@/features/shop/components/product-card";
import { ShopTabs } from "@/features/shop/components/shop-tabs";
import type { Product } from "@/types";

export const metadata: Metadata = {
  title: "Toko Budaya",
  description: "Dapatkan suara dari tiket, merchandise, atau paket ballot.",
};
export const dynamic = "force-dynamic";

function Grid({ items, render }: { items: Product[]; render: (p: Product) => React.ReactNode }) {
  if (items.length === 0)
    return <EmptyState icon={PackageX} title="Belum ada item" description="Nantikan segera." />;
  return <div className="grid gap-x-4 gap-y-7 pt-3 sm:grid-cols-2 lg:grid-cols-4">{items.map(render)}</div>;
}

export default async function ShopPage() {
  const event = await getCurrentEvent();
  if (!event) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <EmptyState icon={CalendarX} title="Belum ada event aktif" />
      </div>
    );
  }

  const all = await listProducts(event.id);
  const ballots = all.filter((p) => p.type === "ballot");
  const products = all.filter((p) => p.type === "product");
  const { bestValueId, savingsPct } = ballotInsights(ballots);
  const open = getVotingState(event) === "open";

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <PageHeader
        title="Toko Budaya"
        description="Setiap tiket, merchandise, dan ballot memberi suara untuk delegasi favoritmu, sekaligus ikut melestarikan budaya Indonesia."
      />
      {!open && (
        <Alert variant="warning">
          <Info />
          <AlertDescription className="text-foreground">
            Periode voting sedang tidak dibuka, pembelian dinonaktifkan.
          </AlertDescription>
        </Alert>
      )}
      <Suspense>
        <ShopTabs
          ballots={
            <Grid
              items={ballots}
              render={(p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  bestValue={p.id === bestValueId}
                  savingsPct={savingsPct.get(p.id)}
                  disabled={!open}
                />
              )}
            />
          }
          products={
            <Grid items={products} render={(p) => <ProductCard key={p.id} product={p} disabled={!open} />} />
          }
        />
      </Suspense>
    </div>
  );
}
