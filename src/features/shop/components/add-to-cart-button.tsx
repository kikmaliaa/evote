"use client";

import { useRouter } from "next/navigation";
import { ShoppingCart, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cart } from "../cart-store";

export function AddToCartButtons({
  productId,
  name,
  disabled,
}: {
  productId: string;
  name: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button
        variant="outline"
        disabled={disabled}
        onClick={() => {
          cart.add(productId);
          toast.success(`${name} ditambahkan ke keranjang`, {
            action: { label: "Lihat", onClick: () => router.push("/keranjang") },
          });
        }}
      >
        <ShoppingCart aria-hidden /> Keranjang
      </Button>
      <Button
        disabled={disabled}
        onClick={() => {
          cart.add(productId);
          router.push("/keranjang");
        }}
      >
        <Zap aria-hidden /> Beli
      </Button>
    </div>
  );
}
