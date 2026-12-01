import "server-only";
import { z } from "zod";

/** Env rahasia: import file ini hanya dari kode server (build akan gagal jika bocor ke client). */
const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  PAYMENT_PROVIDER: z.enum(["mock", "midtrans"]).default("mock"),
  MOCK_PAYMENT_SECRET: z.string().min(16),
  MIDTRANS_SERVER_KEY: z.string().optional(),
});

export const serverEnv = serverSchema.parse({
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  PAYMENT_PROVIDER: process.env.PAYMENT_PROVIDER || undefined,
  MOCK_PAYMENT_SECRET: process.env.MOCK_PAYMENT_SECRET,
  MIDTRANS_SERVER_KEY: process.env.MIDTRANS_SERVER_KEY || undefined,
});
