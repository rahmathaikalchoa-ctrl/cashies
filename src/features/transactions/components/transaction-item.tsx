import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { EntityIcon } from "@/lib/icons";
import { formatRupiah } from "@/lib/money";
import type { Category, Transaction, Wallet } from "@/types/domain";

export type Lookups = { wallets: Map<string, Wallet>; categories: Map<string, Category> };

export function makeLookups(wallets: Wallet[], categories: Category[]): Lookups {
  return {
    wallets: new Map(wallets.map((w) => [w.id, w])),
    categories: new Map(categories.map((c) => [c.id, c])),
  };
}

/** Satu baris transaksi. Masuk/keluar dibedakan dengan tanda +/− dan label, bukan hanya warna. */
export function TransactionItem({
  tx,
  lookups,
  from,
}: {
  tx: Transaction;
  lookups: Lookups;
  /** Halaman asal (dengan filternya) untuk kembali setelah edit/hapus. */
  from?: string;
}) {
  const wallet = lookups.wallets.get(tx.walletId);
  const toWallet = tx.toWalletId ? lookups.wallets.get(tx.toWalletId) : undefined;
  const category = tx.categoryId ? lookups.categories.get(tx.categoryId) : undefined;

  const title = tx.type === "transfer" ? "Transfer" : (category?.name ?? "Tanpa kategori");
  const subtitle =
    tx.type === "transfer"
      ? [`${wallet?.name ?? "?"} → ${toWallet?.name ?? "?"}`, tx.note].filter(Boolean).join(" · ")
      : [wallet?.name, tx.note].filter(Boolean).join(" · ");

  const amountText =
    tx.type === "income"
      ? `+${formatRupiah(tx.amount)}`
      : tx.type === "expense"
        ? `−${formatRupiah(tx.amount)}`
        : formatRupiah(tx.amount);
  const typeLabel = tx.type === "income" ? "Pemasukan" : tx.type === "expense" ? "Pengeluaran" : "Transfer";

  return (
    <Link href={from ? `/transaksi/${tx.id}?from=${encodeURIComponent(from)}` : `/transaksi/${tx.id}`} className="flex min-h-14 items-center gap-3 py-2 hover:bg-muted/50">
      {tx.type === "transfer" ? (
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
          <ArrowLeftRight className="size-4.5" />
        </span>
      ) : (
        <EntityIcon icon={category?.icon ?? null} color={category?.color ?? null} />
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{title}</span>
        {subtitle && <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>}
      </span>
      <span className="text-right">
        <span
          className={
            "block text-sm font-semibold tabular-nums " +
            (tx.type === "income" ? "text-emerald-700" : tx.type === "expense" ? "text-foreground" : "text-muted-foreground")
          }
        >
          {amountText}
        </span>
        <span className="sr-only">{typeLabel}</span>
      </span>
    </Link>
  );
}
