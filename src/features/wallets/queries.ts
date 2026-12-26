import "server-only";
import { cache } from "react";
import { requireDemoSession, requireUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { demoWallets } from "@/lib/demo-data";
import type { Wallet } from "@/types/domain";

/** Semua dompet user beserta saldo berjalan (dihitung di database). */
async function listWalletsUncached(): Promise<Wallet[]> {
  if (isDemoMode()) {
    await requireDemoSession();
    return demoWallets();
  }

  const { supabase } = await requireUser();
  const [walletsRes, balancesRes] = await Promise.all([
    supabase.from("wallets").select("*").order("is_archived").order("created_at"),
    supabase.rpc("get_wallet_balances"),
  ]);
  if (walletsRes.error) throw new Error(`Gagal memuat dompet: ${walletsRes.error.message}`);
  if (balancesRes.error) throw new Error(`Gagal memuat saldo: ${balancesRes.error.message}`);

  const balances = new Map((balancesRes.data ?? []).map((b) => [b.wallet_id, Number(b.balance)]));
  return (walletsRes.data ?? []).map((w) => ({
    id: w.id,
    name: w.name,
    type: w.type,
    icon: w.icon,
    color: w.color,
    isArchived: w.is_archived,
    initialBalance: Number(w.initial_balance),
    balance: balances.get(w.id) ?? Number(w.initial_balance),
  }));
}

/** Di-dedupe per request: dipanggil banyak komponen di satu halaman, query-nya cukup sekali. */
export const listWallets = cache(listWalletsUncached);
