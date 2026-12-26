import "server-only";
import { headers } from "next/headers";

/**
 * URL dasar aplikasi untuk redirect OAuth / email.
 * Urutan: header Origin request → NEXT_PUBLIC_SITE_URL → URL Vercel → localhost.
 * Dengan begitu preview deploy Vercel otomatis memakai URL preview-nya sendiri.
 */
export async function getSiteUrl(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;

  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
