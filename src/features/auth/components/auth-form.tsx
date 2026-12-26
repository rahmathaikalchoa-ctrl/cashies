"use client";

import Link from "next/link";
import { Suspense, useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, loginWithGoogle, register, type AuthState } from "../actions";
import { AuthErrorNotice } from "./auth-error-notice";

type Mode = "login" | "register";

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="text-sm text-destructive">{errors[0]}</p>;
}

export function AuthForm({
  mode,
  demo = false,
  signup = false,
  google = false,
}: {
  mode: Mode;
  demo?: boolean;
  /** Tampilkan link Daftar (pendaftaran umum dibuka). */
  signup?: boolean;
  /** Tampilkan tombol login Google (provider sudah disetel). */
  google?: boolean;
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    mode === "login" ? login : register,
    null,
  );
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <div className="flex flex-col gap-6">
      {demo && (
        <div role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="font-medium">Mode demo (tanpa Supabase)</p>
          <p>Login dengan akun demo yang diatur di <code className="font-mono">.env.local</code>.</p>
          <p className="mt-1 text-xs">Data yang tampil adalah contoh dan tidak tersimpan.</p>
        </div>
      )}
      <Suspense fallback={null}>
        <AuthErrorNotice />
      </Suspense>
      <form action={formAction} className="flex flex-col gap-4">
        {mode === "register" && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="displayName">Nama</Label>
            <Input id="displayName" name="displayName" autoComplete="name" className="h-11" required />
            <FieldError errors={fieldErrors?.displayName} />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{mode === "login" ? "Email / username" : "Email"}</Label>
          <Input id="email" name="email" type={mode === "login" ? "text" : "email"} autoComplete={mode === "login" ? "username" : "email"} autoCapitalize="none" className="h-11" required />
          <FieldError errors={fieldErrors?.email} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="h-11"
            required
          />
          <FieldError errors={fieldErrors?.password} />
        </div>

        {state && !state.ok && !fieldErrors && (
          <p role="alert" className="text-sm text-destructive">{state.error}</p>
        )}
        {state?.ok && <p role="status" className="text-sm text-emerald-700">{state.data.message}</p>}

        <Button type="submit" size="lg" className="h-11" disabled={pending}>
          {pending ? "Memproses…" : mode === "login" ? "Masuk" : "Daftar"}
        </Button>
      </form>

      {google && (
        <>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> atau <span className="h-px flex-1 bg-border" />
          </div>

          <form action={loginWithGoogle}>
            <Button type="submit" variant="outline" size="lg" className="h-11 w-full">
              Lanjut dengan Google
            </Button>
          </form>
        </>
      )}

      {(mode === "register" || signup) && (
        <p className="text-center text-sm text-muted-foreground">
          {mode === "login" ? (
            <>Belum punya akun? <Link href="/register" className="font-medium text-foreground underline">Daftar</Link></>
          ) : (
            <>Sudah punya akun? <Link href="/login" className="font-medium text-foreground underline">Masuk</Link></>
          )}
        </p>
      )}
    </div>
  );
}
