import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

/** Klien Supabase + id user yang login (JWT diverifikasi). Redirect ke /login bila tidak ada sesi. */
async function requireUserUncached() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  return { supabase, userId };
}

/**
 * Mode demo: data contoh juga hanya untuk yang sudah login demo.
 * Data demo memakai tanggal relatif terhadap hari ini (`new Date()`), jadi `await io()`
 * memastikan nilainya dihitung per request, bukan dibekukan saat prerender.
 */
export async function requireDemoSession() {
  if ((await cookies()).get(DEMO_COOKIE)?.value !== "1") redirect("/login");
  await io();
}

/** Di-dedupe per request: dipanggil banyak komponen di satu halaman, query-nya cukup sekali. */
export const requireUser = cache(requireUserUncached);
