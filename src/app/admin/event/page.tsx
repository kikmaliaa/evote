import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { getCurrentEvent } from "@/features/events/queries";
import { EventForm } from "@/features/admin/components/event-form";

export const metadata: Metadata = { title: "Event" };

export default async function AdminEventPage() {
  const event = await getCurrentEvent();
  if (!event) notFound();
  return (
    <>
      <PageHeader title="Pengaturan event" description="Atur info event dan periode voting." />
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <EventForm event={event} />
      </div>
    </>
  );
}
