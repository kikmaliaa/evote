import { z } from "zod";

/**
 * Env publik: aman dipakai di client maupun server.
 * Ditulis eksplisit (bukan process.env[key]) agar Next.js bisa meng-inline nilainya saat build.
 */
const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  // Key publik Supabase: format baru "sb_publishable_..." atau anon key (JWT) lama.
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "Isi NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_EVENT_SLUG: z.string().min(1).default("nusantara-youth-awards-2026"),
  NEXT_PUBLIC_ENABLE_GOOGLE_AUTH: z.boolean(),
});

export const publicEnv = publicSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  // Di Vercel, domain produksi terbaca otomatis jika NEXT_PUBLIC_SITE_URL tidak diisi.
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined),
  NEXT_PUBLIC_EVENT_SLUG: process.env.NEXT_PUBLIC_EVENT_SLUG || undefined,
  NEXT_PUBLIC_ENABLE_GOOGLE_AUTH: process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "true",
});
