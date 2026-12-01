import type { Enums } from "@/types";

export const ORDER_STATUS: Record<
  Enums<"order_status">,
  { label: string; variant: "success" | "warning" | "destructive" | "secondary" }
> = {
  pending: { label: "Menunggu pembayaran", variant: "warning" },
  paid: { label: "Lunas", variant: "success" },
  failed: { label: "Gagal", variant: "destructive" },
  expired: { label: "Kedaluwarsa", variant: "secondary" },
};
