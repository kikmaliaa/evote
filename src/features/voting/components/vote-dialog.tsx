"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowLeft, CheckCircle2, Loader2, Minus, Plus, ShoppingBag, Vote } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { castVote } from "../actions";

type Step = "amount" | "confirm" | "done";

export function VoteDialog({
  candidate,
  balance,
  className,
}: {
  candidate: { id: string; name: string; number: number };
  balance: number;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("amount");
  const [amount, setAmount] = useState(Math.min(1, balance));
  const [currentBalance, setCurrentBalance] = useState(balance);
  const [pending, startTransition] = useTransition();

  const max = currentBalance;
  const valid = Number.isInteger(amount) && amount >= 1 && amount <= max;
  const error =
    amount > max ? `Melebihi saldo (maks. ${formatNumber(max)})` : amount < 1 ? "Minimal 1 suara" : null;
  const presets = Array.from(new Set([1, 5, 10, 25].filter((n) => n < max).concat(max)));

  function reset(o: boolean) {
    setOpen(o);
    if (o) {
      setCurrentBalance(balance);
      setAmount(Math.min(1, balance));
      setStep("amount");
    }
  }

  function submit() {
    startTransition(async () => {
      const res = await castVote({ candidateId: candidate.id, amount });
      if (!res.ok) {
        toast.error(res.error);
        setStep("amount");
        router.refresh(); // sinkronkan saldo jika berubah di tab lain
        return;
      }
      setCurrentBalance(res.newBalance);
      setStep("done");
      toast.success(`${formatNumber(amount)} suara untuk ${candidate.name} berhasil!`);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogTrigger asChild>
        <Button size="lg" className={cn("flex-1", className)}>
          <Vote aria-hidden /> Vote
        </Button>
      </DialogTrigger>
      <DialogContent>
        {step === "amount" && (
          <>
            <DialogHeader>
              <DialogTitle>Vote untuk {candidate.name}</DialogTitle>
              <DialogDescription>
                Saldo kamu: <b className="text-foreground">{formatNumber(max)} suara</b>
              </DialogDescription>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) setStep("confirm");
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="vote-amount">Jumlah suara</Label>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setAmount((a) => Math.max(1, a - 1))}
                    aria-label="Kurangi"
                  >
                    <Minus aria-hidden />
                  </Button>
                  <Input
                    id="vote-amount"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={max}
                    value={Number.isNaN(amount) ? "" : amount}
                    onChange={(e) => setAmount(parseInt(e.target.value, 10))}
                    aria-invalid={!!error}
                    aria-describedby="vote-amount-help"
                    className="text-center text-lg font-bold tabular-nums"
                    autoFocus
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setAmount((a) => Math.min(max, (a || 0) + 1))}
                    aria-label="Tambah"
                  >
                    <Plus aria-hidden />
                  </Button>
                </div>
                <p
                  id="vote-amount-help"
                  className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}
                >
                  {error ?? `Sisa saldo setelah vote: ${formatNumber(max - amount)}`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan cepat">
                {presets.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAmount(n)}
                    aria-pressed={amount === n}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                      amount === n
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-secondary",
                    )}
                  >
                    {n === max ? `Semua (${formatNumber(n)})` : formatNumber(n)}
                  </button>
                ))}
              </div>
              <DialogFooter>
                <Button type="submit" size="lg" className="w-full" disabled={!valid}>
                  Lanjut
                </Button>
              </DialogFooter>
            </form>
          </>
        )}

        {step === "confirm" && (
          <>
            <DialogHeader>
              <DialogTitle>Konfirmasi vote</DialogTitle>
              <DialogDescription>Suara yang sudah diberikan tidak dapat dibatalkan.</DialogDescription>
            </DialogHeader>
            <dl className="space-y-2 rounded-lg bg-secondary/60 p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Kandidat</dt>
                <dd className="font-semibold">
                  No. {candidate.number} · {candidate.name}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Jumlah suara</dt>
                <dd className="text-lg font-extrabold text-primary">{formatNumber(amount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Sisa saldo</dt>
                <dd className="font-semibold">{formatNumber(max - amount)}</dd>
              </div>
            </dl>
            <DialogFooter>
              <Button variant="outline" size="lg" onClick={() => setStep("amount")} disabled={pending}>
                <ArrowLeft aria-hidden /> Ubah
              </Button>
              <Button size="lg" onClick={submit} disabled={pending} className="sm:min-w-40">
                {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Vote aria-hidden />}
                Kirim {formatNumber(amount)} suara
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "done" && (
          <div className="space-y-5 py-2 text-center" role="status">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="size-9" aria-hidden />
            </span>
            <div className="space-y-1">
              <DialogTitle className="text-xl">Terima kasih atas dukunganmu!</DialogTitle>
              <DialogDescription>
                {formatNumber(amount)} suara terkirim untuk {candidate.name}. Sisa saldo:{" "}
                <b className="text-foreground">{formatNumber(currentBalance)} suara</b>.
              </DialogDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              {currentBalance > 0 ? (
                <Button size="lg" variant="outline" className="flex-1" onClick={() => reset(true)}>
                  Vote lagi
                </Button>
              ) : (
                <Button asChild size="lg" variant="accent" className="flex-1">
                  <Link href="/toko">
                    <ShoppingBag aria-hidden /> Beli vote lagi
                  </Link>
                </Button>
              )}
              <Button asChild size="lg" className="flex-1">
                <Link href="/leaderboard">Lihat leaderboard</Link>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
