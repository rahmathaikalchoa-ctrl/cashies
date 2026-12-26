"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { DEMO_READONLY, dbFail } from "@/lib/db-errors";
import { isDemoMode } from "@/lib/demo";
import { budgetSchema, type BudgetInput } from "./schema";

/** Pasang/ubah anggaran satu kategori (satu baris per kategori per user). */
export async function upsertBudget(input: BudgetInput): Promise<ActionResult<{ ok: true }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) return fail("Periksa kembali isian", z.flattenError(parsed.error).fieldErrors);

  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("budgets")
    .upsert(
      { user_id: userId, category_id: parsed.data.categoryId, amount: parsed.data.amount },
      { onConflict: "user_id,category_id" },
    );
  // 23503: kategori bukan milik user atau bukan kategori pengeluaran (FK komposit / category_kind)
  if (error) return dbFail(error, "Gagal menyimpan anggaran");

  revalidatePath("/", "layout");
  return ok({ ok: true as const });
}

export async function deleteBudget(categoryId: string): Promise<ActionResult<{ ok: true }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const { supabase } = await requireUser();
  const { error } = await supabase.from("budgets").delete().eq("category_id", categoryId);
  if (error) return dbFail(error, "Gagal menghapus anggaran");
  revalidatePath("/", "layout");
  return ok({ ok: true as const });
}
