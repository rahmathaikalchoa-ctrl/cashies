/**
 * Hanya izinkan path relatif internal (cegah open redirect).
 * Ditolak: "//host", "/\host" (browser mengubah "\" jadi "/"), dan karakter kontrol/spasi
 * yang bisa dipakai menyelundupkan host.
 */
export function safeReturnTo(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f\s]/.test(value)) return fallback;
  return value;
}
