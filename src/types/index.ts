import type { Database } from "./database";

type PublicSchema = Database["public"];
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];

export type Profile = Tables<"profiles">;
export type EventRow = Tables<"events">;
export type Candidate = Tables<"candidates">;
export type Product = Tables<"products">;
export type Order = Tables<"orders">;
export type OrderItem = Tables<"order_items">;
export type VoteWallet = Tables<"vote_wallets">;
export type Vote = Tables<"votes">;
export type LedgerEntry = Tables<"wallet_ledger">;
