"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { DEMO_READONLY, dbFail } from "@/lib/db-errors";
import { isDemoMode } from "@/lib/demo";
import { adjustBalanceSchema, walletSchema, type WalletInput } from "./schema";

export async function upsertWallet(input: WalletInput): Promise<ActionResult<{ id: string }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const parsed = walletSchema.safeParse(input);
  if (!parsed.success) return fail("Periksa kembali isian", z.flattenError(parsed.error).fieldErrors);

  const { supabase, userId } = await requireUser();
  const { id, initialBalance, ...rest } = parsed.data;
  const row = { ...rest, initial_balance: initialBalance };

  const res = id
    ? await supabase.from("wallets").update(row).eq("id", id).select("id").maybeSingle()
    : await supabase.from("wallets").insert({ ...row, user_id: userId }).select("id").single();
  if (res.error) return dbFail(res.error, "Gagal menyimpan dompet");
  if (!res.data) return fail("Dompet tidak ditemukan");

  revalidatePath("/", "layout");
  return ok({ id: res.data.id });
}

export async function setWalletArchived(id: string, archived: boolean): Promise<ActionResult<{ ok: true }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const { supabase } = await requireUser();

  if (archived) {
    // Sisakan minimal satu dompet aktif supaya form transaksi tetap bisa dipakai
    const { count } = await supabase
      .from("wallets")
      .select("id", { count: "exact", head: true })
      .eq("is_archived", false);
    if ((count ?? 0) <= 1) return fail("Minimal harus ada satu dompet aktif.");
  }

  const { error } = await supabase.from("wallets").update({ is_archived: archived }).eq("id", id);
  if (error) return dbFail(error, "Gagal mengubah dompet");
  revalidatePath("/", "layout");
  return ok({ ok: true as const });
}

/**
 * "Sesuaikan saldo": buat transaksi koreksi dengan kategori sistem "Penyesuaian Saldo"
 * sebesar selisih saldo nyata − saldo app. Tidak dihitung di ringkasan masuk/keluar.
 */
export async function adjustWalletBalance(
  input: z.input<typeof adjustBalanceSchema>,
): Promise<ActionResult<{ difference: number }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const parsed = adjustBalanceSchema.safeParse(input);
  if (!parsed.success) return fail("Saldo tidak valid");
  const { walletId, targetBalance, occurredAt } = parsed.data;

  const { supabase, userId } = await requireUser();
  const { data: balances, error: balErr } = await supabase.rpc("get_wallet_balances");
  if (balErr) return dbFail(balErr, "Gagal membaca saldo");
  const current = balances?.find((b) => b.wallet_id === walletId);
  if (!current) return fail("Dompet tidak ditemukan");

  const difference = targetBalance - Number(current.balance);
  if (difference === 0) return ok({ difference });

  const kind = difference > 0 ? "income" : "expense";
  const { data: cat, error: catErr } = await supabase
    .from("categories")
    .select("id")
    .eq("is_system", true)
    .eq("kind", kind)
    .single();
  if (catErr || !cat) return fail("Kategori Penyesuaian Saldo tidak ditemukan");

  const { error } = await supabase.from("transactions").insert({
    user_id: userId,
    type: kind,
    amount: Math.abs(difference),
    wallet_id: walletId,
    category_id: cat.id,
    occurred_at: occurredAt,
    note: "Penyesuaian saldo",
  });
  if (error) return dbFail(error, "Gagal menyesuaikan saldo");

  revalidatePath("/", "layout");
  return ok({ difference });
}
