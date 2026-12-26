import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Klien dengan secret key: MELEWATI RLS. Hanya untuk operasi admin di server,
 * mis. hapus akun (auth.admin.deleteUser). Jangan pernah diimpor dari Client Component.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) {
    throw new Error("SUPABASE_SECRET_KEY belum diisi (hanya di server).");
  }
  return createClient<Database>(url, secret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
