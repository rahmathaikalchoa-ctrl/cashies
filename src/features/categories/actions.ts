"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { DEMO_READONLY, dbFail } from "@/lib/db-errors";
import { isDemoMode } from "@/lib/demo";
import { categorySchema, type CategoryInput } from "./schema";

export async function upsertCategory(input: CategoryInput): Promise<ActionResult<{ id: string }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return fail("Periksa kembali isian", z.flattenError(parsed.error).fieldErrors);

  const { supabase, userId } = await requireUser();
  const { id, ...row } = parsed.data;

  if (id) {
    // Jenis kategori tidak boleh diubah bila sudah dipakai (akan bentrok dengan tipe transaksi)
    const { data: current } = await supabase.from("categories").select("kind").eq("id", id).maybeSingle();
    if (current && current.kind !== row.kind) {
      const [{ count: used }, { count: budgeted }] = await Promise.all([
        supabase.from("transactions").select("id", { count: "exact", head: true }).eq("category_id", id),
        supabase.from("budgets").select("id", { count: "exact", head: true }).eq("category_id", id),
      ]);
      if (used) return fail("Jenis kategori tidak bisa diubah karena sudah dipakai transaksi.");
      if (budgeted) return fail("Hapus dulu anggaran kategori ini sebelum mengubah jenisnya.");
    }
  }

  const res = id
    ? await supabase.from("categories").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("categories").insert({ ...row, user_id: userId }).select("id").single();
  if (res.error) return dbFail(res.error, "Gagal menyimpan kategori");
  if (!res.data) return fail("Kategori tidak ditemukan");

  revalidatePath("/", "layout");
  return ok({ id: res.data.id });
}

export async function setCategoryArchived(id: string, archived: boolean): Promise<ActionResult<{ ok: true }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const { supabase } = await requireUser();
  const { error } = await supabase.from("categories").update({ is_archived: archived }).eq("id", id);
  if (error) return dbFail(error, "Gagal mengubah kategori");
  revalidatePath("/", "layout");
  return ok({ ok: true as const });
}

/** Hapus hanya bila belum pernah dipakai (aturan bisnis no. 4); selain itu arsipkan. */
export async function deleteCategory(id: string): Promise<ActionResult<{ ok: true }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const { supabase } = await requireUser();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error?.code === "23503") {
    return fail("Kategori sudah dipakai transaksi atau anggaran, jadi tidak bisa dihapus. Arsipkan saja.");
  }
  if (error) return dbFail(error, "Gagal menghapus kategori");
  revalidatePath("/", "layout");
  return ok({ ok: true as const });
}
