import { fail } from "@/lib/action-result";

/** Ubah error Postgres/PostgREST jadi pesan yang bisa dibaca user. */
export function dbFail(error: { code?: string; message: string }, context: string) {
  switch (error.code) {
    case "23503":
      return fail(`${context}: data masih dipakai atau tidak ditemukan.`);
    case "23505":
      return fail(`${context}: data yang sama sudah ada.`);
    case "23514":
      return fail(`${context}: isian tidak memenuhi aturan.`);
    case "42501":
      return fail(`${context}: tidak diizinkan.`);
    case "P0001":
      return fail(`${context}: ${error.message}`);
    default:
      console.error(context, error);
      return fail(`${context}. Coba lagi sebentar.`);
  }
}

export const DEMO_READONLY = fail(
  "Mode demo: perubahan tidak disimpan. Hubungkan Supabase untuk mulai mencatat sungguhan.",
);
