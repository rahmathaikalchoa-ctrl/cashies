import "server-only";
import { cache } from "react";
import { requireDemoSession, requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { demoBudgets } from "@/lib/demo-data";

export type Budget = { categoryId: string; amount: number };

/** Anggaran per kategori (berlaku untuk setiap periode). */
async function listBudgetsUncached(): Promise<Budget[]> {
  if (isDemoMode()) {
    await requireDemoSession();
    return demoBudgets();
  }
  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("budgets").select("category_id, amount");
  if (error) throw new Error(`Gagal memuat anggaran: ${error.message}`);
  return (data ?? []).map((b) => ({ categoryId: b.category_id, amount: Number(b.amount) }));
}

/** Di-dedupe per request: dipanggil banyak komponen di satu halaman, query-nya cukup sekali. */
export const listBudgets = cache(listBudgetsUncached);
