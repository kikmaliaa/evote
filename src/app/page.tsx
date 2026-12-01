import { createClient } from "@/lib/supabase/server";
import { publicEnv } from "@/lib/env";
import { formatNumber, formatRupiah } from "@/lib/format";

/**
 * TAHAP 1 — halaman cek koneksi sementara.
 * Membuktikan: env terbaca, Supabase terhubung, seed masuk, RLS mengizinkan baca publik.
 * Akan diganti landing page di Tahap 2.
 */
export const dynamic = "force-dynamic";

export default async function SetupCheckPage() {
  const supabase = await createClient();
  const { data: event, error } = await supabase
    .from("events")
    .select("id, name, end_at, status")
    .eq("slug", publicEnv.NEXT_PUBLIC_EVENT_SLUG)
    .maybeSingle();

  const [{ data: candidates }, { data: products }] = event
    ? await Promise.all([
        supabase
          .from("candidates")
          .select("id, number, name, origin, vote_count")
          .eq("event_id", event.id)
          .order("number"),
        supabase
          .from("products")
          .select("id, type, name, price, bonus_votes")
          .eq("event_id", event.id)
          .order("type")
          .order("sort_order"),
      ])
    : [{ data: null }, { data: null }];

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <header className="space-y-1">
        <p className="text-primary text-sm font-semibold">Tahap 1 · Setup check</p>
        <h1 className="text-2xl font-bold">{event?.name ?? "Event belum ditemukan"}</h1>
        {error && <p className="text-destructive">Error Supabase: {error.message}</p>}
        {!event && !error && (
          <p className="text-muted-foreground">Jalankan migration & seed terlebih dahulu.</p>
        )}
      </header>

      {candidates && (
        <section className="bg-card rounded-lg border p-4">
          <h2 className="mb-2 font-semibold">Kandidat ({candidates.length})</h2>
          <ul className="divide-y text-sm">
            {candidates.map((c) => (
              <li key={c.id} className="flex justify-between py-2">
                <span>
                  #{c.number} {c.name} <span className="text-muted-foreground">· {c.origin}</span>
                </span>
                <span className="font-medium">{formatNumber(c.vote_count)} vote</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {products && (
        <section className="bg-card rounded-lg border p-4">
          <h2 className="mb-2 font-semibold">Produk & Ballot ({products.length})</h2>
          <ul className="divide-y text-sm">
            {products.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>
                  <span className="bg-secondary text-secondary-foreground rounded px-1.5 py-0.5 text-xs uppercase">
                    {p.type}
                  </span>{" "}
                  {p.name}
                </span>
                <span>
                  {formatRupiah(p.price)} → <b className="text-primary">+{p.bonus_votes} vote</b>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
