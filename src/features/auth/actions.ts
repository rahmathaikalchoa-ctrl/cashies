"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, type ActionResult } from "@/lib/action-result";
import { checkDemoLogin, DEMO_COOKIE, isDemoMode } from "@/lib/demo";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { toLoginEmail } from "@/lib/username";
import { loginSchema, registerSchema } from "./schema";

export type AuthState = ActionResult<{ message: string }> | null;

const DEMO_ONLY = "Mode demo aktif: pendaftaran & login Google dimatikan. Pakai akun demo.";

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (isDemoMode()) {
    const demo = loginSchema.safeParse(Object.fromEntries(formData));
    if (!demo.success) return fail("Periksa kembali isian", z.flattenError(demo.error).fieldErrors);
    if (!checkDemoLogin(demo.data.email, demo.data.password)) {
      return fail("Username atau password salah");
    }
    (await cookies()).set(DEMO_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    redirect("/dashboard");
  }

  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Periksa kembali isian", z.flattenError(parsed.error).fieldErrors);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: toLoginEmail(parsed.data.email),
    password: parsed.data.password,
  });
  if (error) return fail("Email/username atau password salah");

  redirect("/dashboard");
}

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("Periksa kembali isian", z.flattenError(parsed.error).fieldErrors);
  if (isDemoMode()) return fail(DEMO_ONLY);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.displayName },
      emailRedirectTo: `${await getSiteUrl()}/auth/callback?next=/dashboard`,
    },
  });
  if (error) return fail(error.message);

  // Konfirmasi email aktif → belum ada sesi
  if (!data.session) {
    return { ok: true, data: { message: "Cek email kamu untuk konfirmasi akun, lalu login." } };
  }
  redirect("/dashboard");
}

export async function loginWithGoogle() {
  if (isDemoMode()) redirect("/login?error=demo");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await getSiteUrl()}/auth/callback?next=/dashboard` },
  });
  if (error || !data.url) redirect("/login?error=oauth");
  redirect(data.url);
}

export async function logout() {
  if (isDemoMode()) {
    (await cookies()).delete(DEMO_COOKIE);
    redirect("/login");
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
