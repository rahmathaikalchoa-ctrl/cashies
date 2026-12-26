import "server-only";
import { headers } from "next/headers";

/**
 * URL dasar aplikasi untuk redirect OAuth / email.
 * Urutan: NEXT_PUBLIC_SITE_URL → URL Vercel (produksi / preview) → header Origin
 * (hanya saat development; header ini bisa diatur pengirim) → localhost.
 * Supabase tetap memvalidasi hasilnya terhadap daftar Redirect URLs.
 */
export async function getSiteUrl(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;

  if (process.env.NODE_ENV === "development") {
    // Mis. dibuka lewat IP LAN (192.168.x.x) saat dev
    const origin = (await headers()).get("origin");
    if (origin) return origin;
  }
  return "http://localhost:3000";
}
