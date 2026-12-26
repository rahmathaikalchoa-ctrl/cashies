"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth";
import { DEMO_READONLY, dbFail } from "@/lib/db-errors";
import { isDemoMode } from "@/lib/demo";
import { toTransactionRow, transactionSchema, type TransactionInput } from "./schema";

function invalid(error: z.ZodError) {
  return fail("Periksa kembali isian", z.flattenError(error).fieldErrors);
}

export async function createTransaction(input: TransactionInput): Promise<ActionResult<{ id: string }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("transactions")
    .insert({ ...toTransactionRow(parsed.data), user_id: userId })
    .select("id")
    .single();
  if (error) return dbFail(error, "Gagal menyimpan transaksi");

  revalidatePath("/", "layout");
  return ok({ id: data.id });
}

export async function updateTransaction(id: string, input: TransactionInput): Promise<ActionResult<{ id: string }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("transactions")
    .update(toTransactionRow(parsed.data))
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return dbFail(error, "Gagal menyimpan perubahan");
  if (!data) return fail("Transaksi tidak ditemukan");

  revalidatePath("/", "layout");
  return ok({ id: data.id });
}

export async function deleteTransaction(id: string): Promise<ActionResult<{ ok: true }>> {
  if (isDemoMode()) return DEMO_READONLY;
  const { supabase } = await requireUser();
  const { error, count } = await supabase.from("transactions").delete({ count: "exact" }).eq("id", id);
  if (error) return dbFail(error, "Gagal menghapus transaksi");
  if (!count) return fail("Transaksi tidak ditemukan");

  revalidatePath("/", "layout");
  return ok({ ok: true as const });
}
