import Link from "next/link";
import { listCategories } from "@/features/categories/queries";
import { makeLookups, TransactionItem } from "@/features/transactions/components/transaction-item";
import { getRecentTransactions } from "@/features/transactions/queries";
import { listWallets } from "@/features/wallets/queries";

export async function RecentTransactions() {
  const [txs, wallets, categories] = await Promise.all([getRecentTransactions(5), listWallets(), listCategories()]);
  const lookups = makeLookups(wallets, categories);

  return (
    <section aria-labelledby="terakhir-heading" className="rounded-2xl border p-4">
      <div className="mb-1 flex items-baseline justify-between">
        <h2 id="terakhir-heading" className="text-sm font-medium text-muted-foreground">Transaksi terakhir</h2>
        <Link href="/transaksi" className="text-sm font-medium underline-offset-4 hover:underline">Lihat semua</Link>
      </div>
      {txs.length === 0 ? (
        <div className="py-6 text-center text-sm text-muted-foreground">
          <p>Belum ada transaksi.</p>
          <Link href="/transaksi/baru" className="mt-1 inline-block font-medium text-foreground underline">
            Catat sekarang
          </Link>
        </div>
      ) : (
        <ul className="divide-y">
          {txs.map((t) => (
            <li key={t.id}>
              <TransactionItem tx={t} lookups={lookups} from="/dashboard" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
