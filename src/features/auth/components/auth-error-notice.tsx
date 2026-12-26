"use client";

import { useSearchParams } from "next/navigation";

const MESSAGES: Record<string, string> = {
  auth: "Link login atau konfirmasi tidak valid atau sudah kedaluwarsa. Silakan login lagi.",
  oauth: "Login dengan Google sedang tidak tersedia. Pakai username/email dan password.",
  demo: "Mode demo aktif: hanya akun demo yang bisa dipakai.",
  signup: "Pendaftaran akun baru sedang ditutup.",
};

/** Pesan dari redirect (?error=...), mis. dari /auth/callback atau login Google. */
export function AuthErrorNotice() {
  const code = useSearchParams().get("error");
  const message = code ? MESSAGES[code] : null;
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
      {message}
    </p>
  );
}
