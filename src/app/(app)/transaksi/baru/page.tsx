import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { loadTransactionFormData } from "@/features/transactions/form-data";
import { safeReturnTo } from "@/lib/safe-return";
import type { TxType } from "@/types/domain";

export const metadata: Metadata = { title: "Tambah transaksi" };

export default function NewTransactionPage({ searchParams }: PageProps<"/transaksi/baru">) {
  return (
    <>
      <PageHeader title="Tambah transaksi" />
      <Suspense fallback={<FormSkeleton />}>
        <NewTransaction searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewTransaction({ searchParams }: { searchParams: PageProps<"/transaksi/baru">["searchParams"] }) {
  const [params, data] = await Promise.all([searchParams, loadTransactionFormData()]);
  const type = (["income", "expense", "transfer"] as const).includes(params.type as TxType)
    ? (params.type as TxType)
    : "expense";
  return <TransactionForm {...data} initialType={type} returnTo={safeReturnTo(params.from)} />;
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="h-12 animate-pulse rounded-full bg-muted" />
      <div className="h-16 animate-pulse rounded-xl bg-muted" />
      <div className="h-40 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
