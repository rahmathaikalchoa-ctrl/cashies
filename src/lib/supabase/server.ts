import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/** Klien Supabase untuk Server Component, Server Action, dan Route Handler (tunduk RLS). */
export async function createClient() {
  const cookieStore = await cookies();
  // Supabase Auth memeriksa masa berlaku sesi dengan Date.now(): pastikan itu dihitung
  // per request, bukan saat prerender (cacheComponents).
  await io();
  const { url, key } = getSupabaseEnv();

  return createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Dipanggil dari Server Component: cookie tidak bisa ditulis di sini.
          // Aman diabaikan karena proxy.ts yang me-refresh sesi.
        }
      },
    },
  });
}

/** User yang sedang login (JWT diverifikasi), atau null. */
export async function getCurrentUserId(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}
