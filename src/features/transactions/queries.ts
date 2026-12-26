import "server-only";
import { notFound } from "next/navigation";
import { requireDemoSession, requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { demoTransactions } from "@/lib/demo-data";
import { toTransaction } from "@/lib/mappers";
import type { Transaction } from "@/types/domain";

/** Batas aman satu periode; pencatatan pribadi jarang melewati ini dalam sebulan. */
const PERIOD_LIMIT = 1000;

/** Transaksi dalam rentang [start, end], terbaru dulu (urutan stabil: tanggal, dibuat, id). */
export async function listTransactionsInRange(start: string, end: string): Promise<Transaction[]> {
  if (isDemoMode()) {
    await requireDemoSession();
    return demoTransactions().filter((t) => t.occurredAt >= start && t.occurredAt <= end);
  }
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .gte("occurred_at", start)
    .lte("occurred_at", end)
    .order("occurred_at", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(PERIOD_LIMIT);
  if (error) throw new Error(`Gagal memuat transaksi: ${error.message}`);
  return (data ?? []).map(toTransaction);
}

export async function getRecentTransactions(limit = 5): Promise<Transaction[]> {
  if (isDemoMode()) {
    await requireDemoSession();
    return demoTransactions().slice(0, limit);
  }
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("occurred_at", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Gagal memuat transaksi: ${error.message}`);
  return (data ?? []).map(toTransaction);
}

export async function getTransaction(id: string): Promise<Transaction> {
  if (isDemoMode()) {
    await requireDemoSession();
    const tx = demoTransactions().find((t) => t.id === id);
    if (!tx) notFound();
    return tx;
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("transactions").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Gagal memuat transaksi: ${error.message}`);
  if (!data) notFound();
  return toTransaction(data);
}

/**
 * Default cerdas untuk form (target ≤ 3 ketukan): dompet terakhir dipakai dan
 * urutan kategori menurut seberapa sering dipakai (100 transaksi terakhir).
 */
export async function getFormHints(): Promise<{ lastWalletId: string | null; categoryUsage: Record<string, number> }> {
  let recent: Pick<Transaction, "walletId" | "categoryId">[];
  if (isDemoMode()) {
    await requireDemoSession();
    recent = demoTransactions();
  } else {
    const { supabase } = await requireUser();
    const { data } = await supabase
      .from("transactions")
      .select("wallet_id, category_id")
      .neq("type", "transfer")
      .order("created_at", { ascending: false })
      .limit(100);
    recent = (data ?? []).map((r) => ({ walletId: r.wallet_id, categoryId: r.category_id }));
  }
  const categoryUsage: Record<string, number> = {};
  for (const t of recent) if (t.categoryId) categoryUsage[t.categoryId] = (categoryUsage[t.categoryId] ?? 0) + 1;
  return { lastWalletId: recent[0]?.walletId ?? null, categoryUsage };
}

const EXPORT_BATCH = 1000; // batas baris per permintaan PostgREST

/**
 * Semua transaksi untuk ekspor/backup, opsional dibatasi rentang tanggal.
 * Diambil bertahap per 1000 baris supaya tidak terpotong batas PostgREST.
 */
export async function listTransactionsForExport(range?: { start: string; end: string }): Promise<Transaction[]> {
  if (isDemoMode()) {
    await requireDemoSession();
    const all = demoTransactions();
    return range ? all.filter((t) => t.occurredAt >= range.start && t.occurredAt <= range.end) : all;
  }
  const { supabase } = await requireUser();
  const out: Transaction[] = [];
  for (let from = 0; ; from += EXPORT_BATCH) {
    let q = supabase.from("transactions").select("*");
    if (range) q = q.gte("occurred_at", range.start).lte("occurred_at", range.end);
    const { data, error } = await q
      .order("occurred_at", { ascending: true })
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + EXPORT_BATCH - 1);
    if (error) throw new Error(`Gagal memuat transaksi: ${error.message}`);
    out.push(...(data ?? []).map(toTransaction));
    if (!data || data.length < EXPORT_BATCH) return out;
  }
}
