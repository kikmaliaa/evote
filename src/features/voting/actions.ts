"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  candidateId: z.string().uuid("Kandidat tidak valid"),
  amount: z
    .number()
    .int("Jumlah vote harus bilangan bulat")
    .min(1, "Jumlah vote harus lebih dari 0")
    .max(100000),
});

export type CastVoteResult =
  { ok: true; newBalance: number; candidateVoteCount: number } | { ok: false; error: string };

/**
 * Validasi di sini hanya untuk UX (pesan cepat). Validasi yang MENGIKAT ada di RPC cast_vote:
 * saldo dikunci (FOR UPDATE), jumlah ≤ saldo, event masih dibuka; semuanya dalam satu transaksi.
 */
export async function castVote(input: { candidateId: string; amount: number }): Promise<CastVoteResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("cast_vote", {
    p_candidate_id: parsed.data.candidateId,
    p_amount: parsed.data.amount,
  });

  if (error) {
    // Pesan dari RAISE EXCEPTION di DB sudah berbahasa Indonesia & aman ditampilkan.
    const msg =
      error.code === "PGRST301" || /JWT/i.test(error.message)
        ? "Sesi berakhir, silakan masuk lagi"
        : error.message;
    return { ok: false, error: msg };
  }
  const row = data?.[0];
  if (!row) return { ok: false, error: "Vote gagal diproses" };

  revalidatePath("/", "layout");
  return { ok: true, newBalance: row.new_balance, candidateVoteCount: row.candidate_vote_count };
}
