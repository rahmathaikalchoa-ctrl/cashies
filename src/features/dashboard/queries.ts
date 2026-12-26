import "server-only";
import { isDemoMode } from "@/lib/demo";
import { demoMonthlySummary } from "@/lib/demo-data";
import { requireDemoSession, requireUser } from "@/lib/auth";
import { getPeriodRange, type Period } from "@/lib/period";
import type { MonthlySummary } from "@/types/database";

const EMPTY: MonthlySummary = { income: 0, expense: 0, net: 0, byCategory: [], daily: [] };

/** Ringkasan bulanan — agregasi dihitung di database (RPC get_monthly_summary). */
export async function getMonthlySummary(period: Period, monthStartDay: number): Promise<MonthlySummary> {
  if (isDemoMode()) {
    await requireDemoSession();
    return demoMonthlySummary(period, monthStartDay);
  }

  const { start, end } = getPeriodRange(period, monthStartDay);
  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("get_monthly_summary", { p_start: start, p_end: end });
  if (error) throw new Error(`Gagal memuat ringkasan: ${error.message}`);
  return (data as MonthlySummary | null) ?? EMPTY;
}
