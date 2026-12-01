import "server-only";
import { serverEnv } from "@/lib/env.server";
import { midtransProvider } from "./providers/midtrans";
import { mockProvider } from "./providers/mock";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  return serverEnv.PAYMENT_PROVIDER === "midtrans" ? midtransProvider : mockProvider;
}
