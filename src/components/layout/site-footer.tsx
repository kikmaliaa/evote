import { BRAND } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer>
      <div className="tumpal" aria-hidden />
      <div className="bg-kawung px-4 py-8 text-center text-sm text-krem">
        <div className="mx-auto max-w-6xl space-y-1.5">
          <p className="font-serif text-base font-semibold text-emas">{BRAND.tagline}</p>
          <p>
            © {new Date().getFullYear()} {BRAND.name} · {BRAND.festival}
          </p>
          <p className="text-krem/75">
            Hak suara diperoleh dari pembelian tiket atau paket ballot. Pembayaran demo menggunakan gateway
            simulasi.
          </p>
        </div>
      </div>
    </footer>
  );
}
