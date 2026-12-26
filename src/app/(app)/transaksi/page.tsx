import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MonthPicker } from "@/components/layout/month-picker";
import { PageHeader } from "@/components/layout/page-header";
import { listCategories } from "@/features/categories/queries";
import { getProfile } from "@/features/profile/queries";
import { HistoryFilters } from "@/features/transactions/components/history-filters";
import { makeLookups } from "@/features/transactions/components/transaction-item";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import { filterHref, hasActiveFilters, MAX_LIMIT, PAGE_SIZE, parseFilters } from "@/features/transactions/filters";
import { searchTransactions } from "@/features/transactions/queries";
import { listWallets } from "@/features/wallets/queries";
import { formatRupiah } from "@/lib/money";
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
  const [params, profile, today, wallets, categories] = await Promise.all([
    searchParams,
    getProfile(),
    getToday(),
    listWallets(),
    listCategories(),
  ]);
  const p = typeof params.p === "string" ? params.p : undefined;
  const period = isValidPeriod(p) ? p : currentPeriod(profile.monthStartDay, today);
  const filters = parseFilters(params, {
    walletIds: new Set(wallets.map((w) => w.id)),
    categoryIds: new Set(categories.map((c) => c.id)),
  });

  // Mencari → di semua periode (transaksi lama juga ketemu); selain itu per periode terpilih
  const searching = filters.q.length > 0;
  const qLower = filters.q.toLowerCase();
  const { items, hasMore } = await searchTransactions({
    range: searching ? undefined : getPeriodRange(period, profile.monthStartDay),
    type: filters.type,
    categoryId: filters.categoryId,
    walletId: filters.walletId,
    q: filters.q,
    qCategoryIds: searching ? categories.filter((c) => c.name.toLowerCase().includes(qLower)).map((c) => c.id) : [],
    limit: filters.limit,
  });

  // Parameter URL aktif (untuk MonthPicker, bar filter, dan "tampilkan lebih banyak")
  const base = {
    p: isValidPeriod(p) ? p : undefined,
    type: filters.type ?? undefined,
    cat: filters.categoryId ?? undefined,
    wallet: filters.walletId ?? undefined,
    q: filters.q || undefined,
  };
  const filtered = hasActiveFilters(filters);
  // Sama dengan dashboard: Penyesuaian Saldo (kategori sistem) bukan pemasukan/pengeluaran
  const systemIds = new Set(categories.filter((c) => c.isSystem).map((c) => c.id));
  const counted = items.filter((t) => !t.categoryId || !systemIds.has(t.categoryId));
  const income = counted.reduce((s, t) => s + (t.type === "income" ? t.amount : 0), 0);
  const expense = counted.reduce((s, t) => s + (t.type === "expense" ? t.amount : 0), 0);

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      {searching ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Mencari &ldquo;<span className="font-medium text-foreground">{filters.q}</span>&rdquo; di semua periode
        </p>
      ) : (
        <MonthPicker period={period} monthStartDay={profile.monthStartDay} basePath="/transaksi" keep={{ ...base, p: undefined }} />
      )}

      <HistoryFilters base={base} categories={categories} wallets={wallets} />

      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-muted-foreground" aria-live="polite">
            {items.length}
            {hasMore ? "+" : ""} transaksi
            {!hasMore && (income > 0 || expense > 0) && (
              <>
                {" · "}
                {income > 0 && <span className="tabular-nums">Masuk {formatRupiah(income, { sign: true })}</span>}
                {income > 0 && expense > 0 && " · "}
                {expense > 0 && <span className="tabular-nums">Keluar {formatRupiah(-expense, { sign: true })}</span>}
              </>
            )}
          </p>
          {!searching && (
            <a
              href={`/api/export?scope=${period}&format=xlsx`}
              download
              className="flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
            >
              <Download className="size-4" aria-hidden /> Unduh Excel
            </a>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {filtered ? (
            <p>Tidak ada transaksi yang cocok dengan filter{searching ? "" : " di periode ini"}.</p>
          ) : (
            <>
              <p>Belum ada transaksi di periode ini.</p>
              <Link href="/transaksi/baru?from=/transaksi" className="mt-2 inline-block font-medium text-foreground underline">
                Catat transaksi pertama
              </Link>
            </>
          )}
        </div>
      ) : (
        <TransactionList
          transactions={items}
          lookups={makeLookups(wallets, categories)}
          today={today}
          from={filterHref(base, { n: filters.limit > PAGE_SIZE ? String(filters.limit) : null })}
        />
      )}

      {hasMore && filters.limit >= MAX_LIMIT && (
        <p className="text-center text-sm text-muted-foreground">
          Sudah menampilkan {MAX_LIMIT} transaksi. Persempit dengan filter atau kata kunci untuk melihat sisanya.
        </p>
      )}
      {hasMore && filters.limit < MAX_LIMIT && (
        <Link
          href={filterHref(base, { n: String(filters.limit + PAGE_SIZE) })}
          scroll={false}
          className="self-center rounded-full border px-5 py-2.5 text-sm font-medium hover:bg-muted"
        >
          Tampilkan lebih banyak
        </Link>
      )}
    </div>
  );
}
