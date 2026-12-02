"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useTransition } from "react";
import { Gift, Loader2, Minus, Plus, ShieldCheck, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { Separator } from "@/components/ui/separator";
import { formatNumber, formatRupiah } from "@/lib/format";
import { checkout } from "@/features/checkout/actions";
import type { Product } from "@/types";
import { cart, MAX_QTY, useCart } from "../cart-store";

export function CartView({
  products,
  isLoggedIn,
  canBuy,
}: {
  products: Product[];
  isLoggedIn: boolean;
  canBuy: boolean;
}) {
  const lines = useCart();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Gabungkan isi keranjang dengan data produk TERBARU dari server (harga tidak disimpan di client).
  const rows = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return lines.flatMap((l) => {
      const p = byId.get(l.productId);
      return p ? [{ ...l, product: p }] : [];
    });
  }, [lines, products]);

  const total = rows.reduce((s, r) => s + r.product.price * r.qty, 0);
  const votes = rows.reduce((s, r) => s + r.product.bonus_votes * r.qty, 0);
  const staleCount = lines.length - rows.length;

  function onCheckout() {
    if (!isLoggedIn) {
      router.push("/login?next=/keranjang");
      return;
    }
    startTransition(async () => {
      const res = await checkout(rows.map((r) => ({ productId: r.productId, qty: r.qty })));
      if (!res.ok) {
        toast.error(res.error);
        if (res.needLogin) router.push("/login?next=/keranjang");
        return;
      }
      cart.clear();
      toast.success("Pesanan dibuat. Mengarahkan ke pembayaran…");
      router.push(res.redirectUrl);
    });
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="Keranjang masih kosong"
        description="Beli paket ballot atau tiket untuk mendapatkan hak suara."
        action={
          <Button asChild>
            <Link href="/toko">Ke toko</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <ul className="space-y-3 lg:col-span-2" aria-label="Isi keranjang">
        {staleCount > 0 && (
          <li className="text-sm text-muted-foreground">
            {staleCount} item tidak lagi tersedia dan diabaikan.
          </li>
        )}
        {rows.map(({ product: p, qty, productId }) => (
          <li
            key={productId}
            className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="uppercase">
                  {p.type === "ballot" ? "Ballot" : "Produk"}
                </Badge>
                <h3 className="truncate font-semibold">{p.name}</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatRupiah(p.price)} ·{" "}
                <span className="font-medium text-primary">+{formatNumber(p.bonus_votes)} suara</span> / item
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div
                className="flex items-center rounded-lg border"
                role="group"
                aria-label={`Jumlah ${p.name}`}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => cart.setQty(productId, qty - 1)}
                  aria-label="Kurangi"
                >
                  <Minus aria-hidden />
                </Button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_QTY}
                  value={qty}
                  onChange={(e) => cart.setQty(productId, Math.max(1, Number(e.target.value) || 1))}
                  className="w-12 [appearance:textfield] bg-transparent text-center font-semibold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none"
                  aria-label="Jumlah"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => cart.setQty(productId, qty + 1)}
                  disabled={qty >= MAX_QTY}
                  aria-label="Tambah"
                >
                  <Plus aria-hidden />
                </Button>
              </div>
              <p className="w-28 text-right font-bold tabular-nums">{formatRupiah(p.price * qty)}</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => cart.remove(productId)}
                aria-label={`Hapus ${p.name}`}
              >
                <Trash2 className="text-destructive" aria-hidden />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit space-y-4 rounded-xl border bg-card p-5 lg:sticky lg:top-20">
        <h2 className="font-bold">Ringkasan</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Total item</dt>
            <dd className="tabular-nums">{rows.reduce((s, r) => s + r.qty, 0)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="flex items-center gap-1 text-muted-foreground">
              <Gift className="size-4" aria-hidden /> Suara yang didapat
            </dt>
            <dd className="font-semibold text-primary tabular-nums">+{formatNumber(votes)} suara</dd>
          </div>
          <Separator />
          <div className="flex justify-between text-base">
            <dt className="font-semibold">Total bayar</dt>
            <dd className="font-extrabold tabular-nums">{formatRupiah(total)}</dd>
          </div>
        </dl>
        <Button size="lg" className="w-full" onClick={onCheckout} disabled={pending || !canBuy}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {!canBuy ? "Periode voting ditutup" : isLoggedIn ? "Checkout & Bayar" : "Masuk untuk checkout"}
        </Button>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
          Harga dihitung ulang di server. Suara masuk ke wallet setelah pembayaran terverifikasi.
        </p>
      </aside>
    </div>
  );
}
