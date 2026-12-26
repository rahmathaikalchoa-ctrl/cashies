import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MonthPicker } from "@/components/layout/month-picker";
import { PageHeader } from "@/components/layout/page-header";
import { listCategories } from "@/features/categories/queries";
import { getProfile } from "@/features/profile/queries";
import { makeLookups } from "@/features/transactions/components/transaction-item";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { listTransactionsInRange } from "@/features/transactions/queries";
import { listWallets } from "@/features/wallets/queries";
import { currentPeriod, getPeriodRange, isValidPeriod } from "@/lib/period";
import { getToday } from "@/lib/today";

export const metadata: Metadata = { title: "Riwayat" };

export default function TransactionsPage({ searchParams }: PageProps<"/transaksi">) {
  return (
    <>
      <PageHeader title="Riwayat" />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" aria-busy="true" />}>
        <History searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function History({ searchParams }: { searchParams: PageProps<"/transaksi">["searchParams"] }) {
  const [{ p }, profile, today] = await Promise.all([searchParams, getProfile(), getToday()]);
  const period = isValidPeriod(p) ? p : currentPeriod(profile.monthStartDay, today);
  const { start, end } = getPeriodRange(period, profile.monthStartDay);
  const [transactions, wallets, categories] = await Promise.all([
    listTransactionsInRange(start, end),
    listWallets(),
    listCategories(),
  ]);

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <MonthPicker period={period} monthStartDay={profile.monthStartDay} basePath="/transaksi" />
      {transactions.length > 0 && (
        <a
          href={`/api/export?scope=${period}&format=xlsx`}
          download
          className="flex items-center justify-end gap-1.5 self-end text-sm font-medium underline-offset-4 hover:underline"
        >
          <Download className="size-4" aria-hidden /> Unduh Excel
        </a>
      )}
      {transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          <p>Belum ada transaksi di periode ini.</p>
          <Link href="/transaksi/baru?from=/transaksi" className="mt-2 inline-block font-medium text-foreground underline">
            Catat transaksi pertama
          </Link>
        </div>
      ) : (
        <TransactionList transactions={transactions} lookups={makeLookups(wallets, categories)} today={today} />
      )}
    </div>
  );
}
