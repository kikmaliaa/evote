import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ProductForm } from "@/features/admin/components/product-form";

export const metadata: Metadata = { title: "Tambah produk" };

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  return (
    <>
      <PageHeader title={type === "product" ? "Tambah produk" : "Tambah paket ballot"} />
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <ProductForm defaultType={type === "product" ? "product" : "ballot"} />
      </div>
    </>
  );
}
