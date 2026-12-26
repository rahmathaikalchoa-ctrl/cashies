/**
 * Login dengan username: Supabase Auth hanya mengenal email, jadi username
 * dipetakan ke email internal "<username>@cashies.local". Email ini tidak pernah
 * menerima surat; akunnya dibuat lewat `npm run user:create` (sudah terkonfirmasi).
 */
export const USERNAME_EMAIL_DOMAIN = "cashies.local";

const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;

export function isValidUsername(value: string): boolean {
  return USERNAME_RE.test(value.trim().toLowerCase());
}

/** "bambites" → "bambites@cashies.local"; email biasa dikembalikan apa adanya. */
export function toLoginEmail(identifier: string): string {
  const v = identifier.trim().toLowerCase();
  return v.includes("@") ? v : `${v}@${USERNAME_EMAIL_DOMAIN}`;
}
