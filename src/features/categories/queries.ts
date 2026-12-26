import "server-only";
import { cache } from "react";
import { requireDemoSession, requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { demoCategories } from "@/lib/demo-data";
import { toCategory } from "@/lib/mappers";
import type { Category } from "@/types/domain";

async function listCategoriesUncached(): Promise<Category[]> {
  if (isDemoMode()) {
    await requireDemoSession();
    return demoCategories();
  }

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("is_archived")
    .order("created_at");
  if (error) throw new Error(`Gagal memuat kategori: ${error.message}`);
  return (data ?? []).map(toCategory);
}

/** Di-dedupe per request: dipanggil banyak komponen di satu halaman, query-nya cukup sekali. */
export const listCategories = cache(listCategoriesUncached);
