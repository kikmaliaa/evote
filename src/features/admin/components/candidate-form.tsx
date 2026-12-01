"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { CheckboxField, FormField } from "@/components/form-field";
import type { Candidate } from "@/types";
import { saveCandidate } from "../actions";
import type { FormState } from "../schemas";
import { FormError } from "./form-error";
import { SubmitButton } from "@/components/submit-button";

export function CandidateForm({ candidate, nextNumber }: { candidate?: Candidate; nextNumber?: number }) {
  const [state, action] = useActionState<FormState, FormData>(
    saveCandidate.bind(null, candidate?.id ?? null),
    {},
  );
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormError message={state.error} />
      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <FormField name="name" label="Nama kandidat" defaultValue={candidate?.name} error={e.name} required />
        <FormField
          name="number"
          label="No. urut"
          type="number"
          min={1}
          defaultValue={candidate?.number ?? nextNumber}
          error={e.number}
        />
      </div>
      <FormField
        name="slug"
        label="Slug URL"
        defaultValue={candidate?.slug}
        error={e.slug}
        hint="Kosongkan untuk dibuat otomatis dari nama. Contoh: alya-putri"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="origin" label="Asal / tim" defaultValue={candidate?.origin ?? ""} error={e.origin} />
        <FormField
          name="category"
          label="Kategori"
          defaultValue={candidate?.category ?? ""}
          error={e.category}
          hint="Dipakai untuk filter, mis. Vokal / Tari"
        />
      </div>
      <FormField
        name="photo_url"
        label="URL foto"
        type="url"
        placeholder="https://…"
        defaultValue={candidate?.photo_url ?? ""}
        error={e.photo_url}
      />
      <FormField
        name="description"
        label="Deskripsi / profil"
        multiline
        defaultValue={candidate?.description ?? ""}
        error={e.description}
      />
      <CheckboxField
        name="is_active"
        label="Tampilkan ke publik (aktif)"
        defaultChecked={candidate?.is_active ?? true}
      />
      {candidate && (
        <p className="text-sm text-muted-foreground">
          Jumlah vote saat ini: <b>{candidate.vote_count}</b> (hanya bisa berubah lewat proses vote).
        </p>
      )}
      <div className="flex gap-2">
        <SubmitButton>{candidate ? "Simpan perubahan" : "Tambah kandidat"}</SubmitButton>
        <Button asChild variant="outline">
          <Link href="/admin/kandidat">Batal</Link>
        </Button>
      </div>
    </form>
  );
}
