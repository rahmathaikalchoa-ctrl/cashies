import "server-only";
import { requireDemoSession, requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { demoBudgets } from "@/lib/demo-data";

export type Budget = { categoryId: string; amount: number };

/** Anggaran per kategori (berlaku untuk setiap periode). */
export async function listBudgets(): Promise<Budget[]> {
  if (isDemoMode()) {
    await requireDemoSession();
    return demoBudgets();
  }
  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("budgets").select("category_id, amount");
  if (error) throw new Error(`Gagal memuat anggaran: ${error.message}`);
  return (data ?? []).map((b) => ({ categoryId: b.category_id, amount: Number(b.amount) }));
}
