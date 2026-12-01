export function SiteFooter() {
  return (
    <footer className="text-muted-foreground border-t py-8 text-center text-sm">
      <div className="mx-auto max-w-6xl space-y-1 px-4">
        <p>© {new Date().getFullYear()} E-Vote · Nusantara Youth Awards</p>
        <p>
          Hak suara diperoleh dari pembelian tiket atau paket ballot. Pembayaran demo menggunakan gateway
          simulasi.
        </p>
      </div>
    </footer>
  );
}
