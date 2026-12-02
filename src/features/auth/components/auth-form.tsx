"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { signIn, signInWithGoogle, signUp } from "../actions";
import type { AuthFormState } from "../schemas";
import { publicEnv } from "@/lib/env";

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}

function Field({
  id,
  label,
  error,
  ...props
}: React.ComponentProps<typeof Input> & { id: string; label: string; error?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthForm({
  mode,
  next,
  oauthError,
  loggedOut,
}: {
  mode: "login" | "register";
  next: string;
  oauthError?: boolean;
  loggedOut?: boolean;
}) {
  const [state, action] = useActionState<AuthFormState, FormData>(mode === "login" ? signIn : signUp, {});
  const isLogin = mode === "login";
  const otherHref = `${isLogin ? "/register" : "/login"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="space-y-6">
      {(state.error || oauthError) && (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription className="text-destructive">
            {state.error ?? "Login gagal. Silakan coba lagi."}
          </AlertDescription>
        </Alert>
      )}
      {loggedOut && !state.error && (
        <Alert variant="success">
          <CheckCircle2 />
          <AlertDescription className="text-foreground">
            Kamu sudah keluar. Sampai jumpa lagi!
          </AlertDescription>
        </Alert>
      )}
      {state.message && (
        <Alert variant="success">
          <CheckCircle2 />
          <AlertDescription className="text-foreground">{state.message}</AlertDescription>
        </Alert>
      )}

      {publicEnv.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH && (
        <>
          <form action={signInWithGoogle}>
            <input type="hidden" name="next" value={next} />
            <Button type="submit" variant="outline" size="lg" className="w-full">
              <svg viewBox="0 0 24 24" aria-hidden className="size-5">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38z"
                />
              </svg>
              Lanjutkan dengan Google
            </Button>
          </form>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Separator className="flex-1" /> atau dengan email <Separator className="flex-1" />
          </div>
        </>
      )}

      <form action={action} className="space-y-4" noValidate>
        <input type="hidden" name="next" value={next} />
        {!isLogin && (
          <Field
            id="fullName"
            label="Nama lengkap"
            autoComplete="name"
            defaultValue={state.values?.fullName}
            error={state.fieldErrors?.fullName}
          />
        )}
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          error={state.fieldErrors?.password}
        />
        <SubmitButton>{isLogin ? "Masuk" : "Daftar"}</SubmitButton>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {isLogin ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
        <Link href={otherHref} className="font-semibold text-primary hover:underline">
          {isLogin ? "Daftar gratis" : "Masuk"}
        </Link>
      </p>
    </div>
  );
}
