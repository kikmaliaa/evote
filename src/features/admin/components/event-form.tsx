"use client";

import { useActionState } from "react";
import { FormField, SelectField } from "@/components/form-field";
import { isoToWibInput } from "@/lib/datetime";
import type { EventRow } from "@/types";
import { updateEvent } from "../actions";
import type { FormState } from "../schemas";
import { FormError } from "./form-error";
import { SubmitButton } from "@/components/submit-button";

export function EventForm({ event }: { event: EventRow }) {
  const [state, action] = useActionState<FormState, FormData>(updateEvent.bind(null, event.id), {});
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormError message={state.error} />
      <FormField name="name" label="Nama event" defaultValue={event.name} error={e.name} />
      <FormField name="tagline" label="Tagline" defaultValue={event.tagline ?? ""} error={e.tagline} />
      <FormField
        name="description"
        label="Deskripsi"
        multiline
        defaultValue={event.description ?? ""}
        error={e.description}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="location" label="Lokasi" defaultValue={event.location ?? ""} error={e.location} />
        <FormField
          name="banner_url"
          label="URL banner"
          type="url"
          defaultValue={event.banner_url ?? ""}
          error={e.banner_url}
        />
        <FormField
          name="start_at"
          label="Voting dibuka (WIB)"
          type="datetime-local"
          defaultValue={isoToWibInput(event.start_at)}
          error={e.start_at}
        />
        <FormField
          name="end_at"
          label="Voting ditutup (WIB)"
          type="datetime-local"
          defaultValue={isoToWibInput(event.end_at)}
          error={e.end_at}
          hint="Setelah waktu ini vote & pembelian otomatis terkunci"
        />
      </div>
      <SelectField
        name="status"
        label="Status"
        defaultValue={event.status}
        options={[
          { value: "open", label: "Dibuka" },
          { value: "closed", label: "Ditutup" },
          { value: "draft", label: "Draft (tersembunyi dari publik)" },
        ]}
      />
      <SubmitButton>Simpan event</SubmitButton>
    </form>
  );
}
