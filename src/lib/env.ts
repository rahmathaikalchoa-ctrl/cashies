/**
 * Env publik Supabase. Mendukung nama key baru (publishable) maupun lama (anon),
 * karena integrasi Supabase di Vercel bisa mengisi salah satunya.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Env Supabase belum diisi: NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (lihat .env.example).",
    );
  }
  return { url, key };
}

/**
 * Fitur auth opsional, default MATI. Aktifkan lewat env (juga di Vercel):
 *  - NEXT_PUBLIC_ENABLE_SIGNUP=true        → halaman Daftar terbuka (butuh SMTP sendiri di Supabase)
 *  - NEXT_PUBLIC_ENABLE_GOOGLE_LOGIN=true  → tombol "Lanjut dengan Google" (aktifkan provider di Supabase dulu)
 */
export function getAuthFeatures() {
  return {
    signup: process.env.NEXT_PUBLIC_ENABLE_SIGNUP === "true",
    google: process.env.NEXT_PUBLIC_ENABLE_GOOGLE_LOGIN === "true",
  };
}
