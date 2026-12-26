import "server-only";
import { listCategories } from "@/features/categories/queries";
import { listWallets } from "@/features/wallets/queries";
import { previousDay } from "@/lib/format-date";
import { getToday } from "@/lib/today";
import { getFormHints } from "./queries";

/** Semua yang dibutuhkan form transaksi, diambil paralel. */
export async function loadTransactionFormData() {
  const [wallets, categories, hints, today] = await Promise.all([
    listWallets(),
    listCategories(),
    getFormHints(),
    getToday(),
  ]);
  return {
    wallets,
    categories,
    categoryUsage: hints.categoryUsage,
    defaultWalletId: hints.lastWalletId,
    today,
    yesterday: previousDay(today),
  };
}
