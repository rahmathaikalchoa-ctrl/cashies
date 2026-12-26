"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { DEMO_READONLY, dbFail } from "@/lib/db-errors";
import { isDemoMode } from "@/lib/demo";
import { profileSchema, type ProfileInput } from "./schema";

/** Ubah nama tampilan & awal bulan. Semua periode (dashboard, riwayat, anggaran) ikut menyesuaikan. */
export async function updateProfile(input: ProfileInput): Promise<ActionResult<{ ok: true }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return fail("Periksa kembali isian", z.flattenError(parsed.error).fieldErrors);

  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName, month_start_day: parsed.data.monthStartDay })
    .eq("id", userId)
    .select("id")
    .maybeSingle();
  if (error) return dbFail(error, "Gagal menyimpan pengaturan");
  if (!data) return fail("Profil tidak ditemukan");

  revalidatePath("/", "layout");
  return ok({ ok: true as const });
}
