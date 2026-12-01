import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { adminGetProduct } from "@/features/admin/queries";
import { ProductForm } from "@/features/admin/components/product-form";

export const metadata: Metadata = { title: "Edit produk" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = /^[0-9a-f-]{36}$/i.test(id) ? await adminGetProduct(id) : null;
  if (!product) notFound();
  return (
    <>
      <PageHeader title={`Edit: ${product.name}`} />
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <ProductForm product={product} />
      </div>
    </>
  );
}
