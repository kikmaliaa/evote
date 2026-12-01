import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { formatNumber, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import { pricePerVote } from "../utils";
import { AddToCartButtons } from "./add-to-cart-button";
import { productIcon } from "./product-icon";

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

  return (
    <article
      className={cn(
        "relative flex flex-col rounded-2xl border-2 border-transparent bg-card p-5 text-center shadow-[0_6px_18px_rgba(90,58,34,0.08)]",
        bestValue && "border-emas",
      )}
    >
      {bestValue && (
        <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-emas px-3 py-1 text-[11px] font-bold tracking-wider whitespace-nowrap text-marun-tua uppercase shadow">
          Paling Hemat
        </span>
      )}

      {product.image_url ? (
        <div className="frame-emas relative mx-auto mb-3 aspect-[16/9] w-full overflow-hidden rounded-xl">
          <Image
            src={product.image_url}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <span className="mb-1 text-[38px] leading-none" aria-hidden>
          {productIcon(product.name, product.type)}
        </span>
      )}

      <h3 className="mt-2 text-lg leading-tight font-semibold text-marun dark:text-emas">{product.name}</h3>
      <p className="mt-2 text-[22px] font-semibold text-cokelat tabular-nums dark:text-krem">
        {formatRupiah(product.price)}
      </p>

      {/* Jumlah suara dibuat menonjol: ini nilai utama bagi voter */}
      <p className="mt-1 text-sm">
        {isBallot ? "" : "+ "}
        <b className="text-marun dark:text-emas">{formatNumber(product.bonus_votes)} suara</b>
        {isBallot && (
          <span className="text-muted-foreground">
            {" "}
            · {formatRupiah(Math.round(pricePerVote(product)))}/suara
          </span>
        )}
      </p>
      {product.description && (
        <p className="mt-1.5 text-[13px] text-muted-foreground">{product.description}</p>
      )}

      <div className="mt-3 flex min-h-6 flex-wrap justify-center gap-1.5">
        {isBallot && savingsPct !== undefined && savingsPct > 0 && (
          <Badge variant="success">Hemat {savingsPct}%</Badge>
        )}
        {!isBallot && product.stock !== null && (
          <Badge variant={soldOut ? "destructive" : "secondary"}>
            {soldOut ? "Habis" : `Sisa ${formatNumber(product.stock)}`}
          </Badge>
        )}
      </div>

      <div className="mt-auto pt-4">
        <AddToCartButtons productId={product.id} name={product.name} disabled={disabled || soldOut} />
      </div>
    </article>
  );
}
