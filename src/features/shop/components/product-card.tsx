import Image from "next/image";
import { Gift, Package, Ticket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatNumber, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import { pricePerVote } from "../utils";
import { AddToCartButtons } from "./add-to-cart-button";

export function ProductCard({
  product,
  bestValue,
  savingsPct,
  disabled,
}: {
  product: Product;
  bestValue?: boolean;
  savingsPct?: number;
  disabled?: boolean;
}) {
  const isBallot = product.type === "ballot";
  const soldOut = product.stock !== null && product.stock <= 0;
  const Icon = isBallot ? Package : Ticket;

  return (
    <article
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm",
        bestValue && "border-accent ring-2 ring-accent",
      )}
    >
      {bestValue && (
        <span className="absolute top-3 right-3 z-10 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground shadow">
          ⭐ Paling Hemat
        </span>
      )}

      {!isBallot && (
        <div className="relative aspect-[16/9] bg-gradient-to-br from-primary to-[oklch(0.4_0.2_300)]">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          ) : (
            <Icon
              className="absolute top-1/2 left-1/2 size-14 -translate-x-1/2 -translate-y-1/2 text-white/80"
              aria-hidden
            />
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-1.5">
          {isBallot && (
            <span className="mb-2 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
          )}
          <h3 className="text-lg leading-tight font-bold">{product.name}</h3>
          {product.description && <p className="text-sm text-muted-foreground">{product.description}</p>}
        </div>

        {/* Label bonus vote dibuat menonjol: ini nilai utama bagi voter */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isBallot ? "default" : "accent"} className="px-3 py-1 text-sm">
            <Gift aria-hidden /> {isBallot ? "" : "Bonus "}
            {formatNumber(product.bonus_votes)} vote
          </Badge>
          {isBallot && savingsPct !== undefined && savingsPct > 0 && (
            <Badge variant="success">Hemat {savingsPct}%</Badge>
          )}
          {!isBallot && product.stock !== null && (
            <Badge variant={soldOut ? "destructive" : "secondary"}>
              {soldOut ? "Habis" : `Sisa ${formatNumber(product.stock)}`}
            </Badge>
          )}
        </div>

        <div className="mt-auto space-y-3">
          <div>
            <p className="text-2xl font-extrabold tabular-nums">{formatRupiah(product.price)}</p>
            {isBallot && (
              <p className="text-xs text-muted-foreground">
                {formatRupiah(Math.round(pricePerVote(product)))} / vote
              </p>
            )}
          </div>
          <AddToCartButtons productId={product.id} name={product.name} disabled={disabled || soldOut} />
        </div>
      </div>
    </article>
  );
}
