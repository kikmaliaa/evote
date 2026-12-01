import "server-only";
import { z } from "zod";

/**
 * Env rahasia: import file ini hanya dari kode server (build gagal jika bocor ke client).
 * Divalidasi saat PERTAMA KALI dipakai (bukan saat build), sehingga `next build` tidak butuh secret
 * dan error konfigurasi muncul jelas saat runtime.
 */
const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "SUPABASE_SERVICE_ROLE_KEY belum di-set"),
  PAYMENT_PROVIDER: z.enum(["mock", "midtrans"]).default("mock"),
  MOCK_PAYMENT_SECRET: z.string().min(16, "MOCK_PAYMENT_SECRET minimal 16 karakter"),
  MIDTRANS_SERVER_KEY: z.string().optional(),
});

type ServerEnv = z.infer<typeof serverSchema>;
let cached: ServerEnv | null = null;

function load(): ServerEnv {
  cached ??= serverSchema.parse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    PAYMENT_PROVIDER: process.env.PAYMENT_PROVIDER || undefined,
    MOCK_PAYMENT_SECRET: process.env.MOCK_PAYMENT_SECRET,
    MIDTRANS_SERVER_KEY: process.env.MIDTRANS_SERVER_KEY || undefined,
  });
  return cached;
}

export const serverEnv = new Proxy({} as ServerEnv, {
  get: (_t, key: string) => load()[key as keyof ServerEnv],
});
