"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Package, Ticket } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** Tab Produk/Ballot tersinkron ke URL (?tab=ballot) supaya bisa dibagikan & tombol back bekerja. */
export function ShopTabs({ products, ballots }: { products: React.ReactNode; ballots: React.ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const tab = params.get("tab") === "produk" ? "produk" : "ballot";

  return (
    <Tabs value={tab} onValueChange={(v) => router.replace(`/toko?tab=${v}`, { scroll: false })}>
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="ballot">
          <Package aria-hidden /> Paket Ballot
        </TabsTrigger>
        <TabsTrigger value="produk">
          <Ticket aria-hidden /> Tiket & Merchandise
        </TabsTrigger>
      </TabsList>
      <TabsContent value="ballot">{ballots}</TabsContent>
      <TabsContent value="produk">{products}</TabsContent>
    </Tabs>
  );
}
