/**
 * Mode demo: pakai aplikasi tanpa proyek Supabase.
 * Aktif bila DEMO_MODE=true di .env.local. Login memakai akun demo dari env
 * (DEMO_USERNAME / DEMO_PASSWORD), sesi disimpan di cookie, dan data berasal
 * dari contoh di src/lib/demo-data.ts.
 *
 * Hanya untuk laptop sendiri: tidak pernah aktif di deploy Vercel mana pun (Production
 * maupun Preview), walau env-nya terisi. Cookie demo bisa dibuat siapa saja, jadi mode
 * ini tidak boleh terbuka di internet.
 */

export const DEMO_COOKIE = "cashies_demo";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

export function isDemoMode(): boolean {
  if (process.env.VERCEL || process.env.VERCEL_ENV) return false;
  return process.env.DEMO_MODE === "true";
}

/** Akun demo dari env; null bila belum diatur (login demo ditolak). */
export function getDemoCredentials(): { username: string; password: string } | null {
  const username = process.env.DEMO_USERNAME?.trim();
  const password = process.env.DEMO_PASSWORD;
  if (!username || !password) return null;
  return { username, password };
}

export function checkDemoLogin(username: string, password: string): boolean {
  const creds = getDemoCredentials();
  if (!creds) return false;
  return username.trim().toLowerCase() === creds.username.toLowerCase() && password === creds.password;
}
