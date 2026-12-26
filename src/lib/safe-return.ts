/** Hanya izinkan path relatif internal (cegah open redirect). */
export function safeReturnTo(value: unknown, fallback = "/dashboard"): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}
