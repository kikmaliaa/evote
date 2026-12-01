import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getCurrentUser } from "@/features/auth/queries";
import { getCurrentEvent } from "@/features/events/queries";
import { getVotingState } from "@/features/events/utils";
import { listProducts } from "@/features/shop/queries";
import { CartView } from "@/features/shop/components/cart-view";

export const metadata: Metadata = { title: "Keranjang" };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const [event, user] = await Promise.all([getCurrentEvent(), getCurrentUser()]);
  const products = event ? await listProducts(event.id) : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <PageHeader title="Keranjang" />
      <CartView
        products={products}
        isLoggedIn={!!user}
        canBuy={!!event && getVotingState(event) === "open"}
      />
    </div>
  );
}
