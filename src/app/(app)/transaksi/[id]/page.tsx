import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DeleteTransactionButton } from "@/features/transactions/components/delete-transaction-button";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { loadTransactionFormData } from "@/features/transactions/form-data";
import { getTransaction } from "@/features/transactions/queries";
import { safeReturnTo } from "@/lib/safe-return";

export const metadata: Metadata = { title: "Detail transaksi" };

export default function TransactionDetailPage(props: PageProps<"/transaksi/[id]">) {
  return (
    <>
      <PageHeader title="Detail transaksi" />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />}>
        <TransactionDetail {...props} />
      </Suspense>
    </>
  );
}

async function TransactionDetail({ params, searchParams }: PageProps<"/transaksi/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [tx, data] = await Promise.all([getTransaction(id), loadTransactionFormData()]);
  const returnTo = safeReturnTo(sp.from, "/transaksi");

  return (
    <TransactionForm
      {...data}
      initial={tx}
      returnTo={returnTo}
      extra={<DeleteTransactionButton id={tx.id} returnTo={returnTo} />}
    />
  );
}
