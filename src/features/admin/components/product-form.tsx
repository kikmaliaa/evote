"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { CheckboxField, FormField, SelectField } from "@/components/form-field";
import type { Product } from "@/types";
import { saveProduct } from "../actions";
import type { FormState } from "../schemas";
import { FormError } from "./form-error";
import { SubmitButton } from "@/components/submit-button";

export function ProductForm({
  product,
  defaultType = "ballot",
}: {
  product?: Product;
  defaultType?: "product" | "ballot";
}) {
  const [state, action] = useActionState<FormState, FormData>(
    saveProduct.bind(null, product?.id ?? null),
    {},
  );
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormError message={state.error} />
      <SelectField
        name="type"
        label="Jenis"
        defaultValue={product?.type ?? defaultType}
        options={[
          { value: "ballot", label: "Paket Ballot (khusus vote)" },
          { value: "product", label: "Produk (tiket/merch + bonus vote)" },
        ]}
        error={e.type}
      />
      <FormField name="name" label="Nama" defaultValue={product?.name} error={e.name} />
      <FormField
        name="description"
        label="Deskripsi"
        multiline
        defaultValue={product?.description ?? ""}
        error={e.description}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          name="price"
          label="Harga (Rp)"
          type="number"
          min={1}
          inputMode="numeric"
          defaultValue={product?.price}
          error={e.price}
        />
        <FormField
          name="bonus_votes"
          label="Suara yang didapat"
          type="number"
          min={0}
          inputMode="numeric"
          defaultValue={product?.bonus_votes}
          error={e.bonus_votes}
          hint="Per 1 item yang dibeli"
        />
        <FormField
          name="stock"
          label="Stok"
          type="number"
          min={0}
          defaultValue={product?.stock ?? ""}
          error={e.stock}
          hint="Kosongkan = tak terbatas"
        />
        <FormField
          name="sort_order"
          label="Urutan tampil"
          type="number"
          min={0}
          defaultValue={product?.sort_order ?? 0}
          error={e.sort_order}
        />
      </div>
      <FormField
        name="image_url"
        label="URL gambar (opsional)"
        type="url"
        placeholder="https://…"
        defaultValue={product?.image_url ?? ""}
        error={e.image_url}
      />
      <CheckboxField name="is_active" label="Dijual (aktif)" defaultChecked={product?.is_active ?? true} />
      <div className="flex gap-2">
        <SubmitButton>{product ? "Simpan perubahan" : "Tambah"}</SubmitButton>
        <Button asChild variant="outline">
          <Link href="/admin/produk">Batal</Link>
        </Button>
      </div>
    </form>
  );
}
