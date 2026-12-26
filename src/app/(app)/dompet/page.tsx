import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { WalletManager } from "@/features/wallets/components/wallet-manager";
import { listWallets } from "@/features/wallets/queries";
import { getToday } from "@/lib/today";

export const metadata: Metadata = { title: "Dompet" };

export default function WalletsPage() {
  return (
    <>
      <PageHeader title="Dompet" />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" aria-busy="true" />}>
        <Wallets />
      </Suspense>
    </>
  );
}

async function Wallets() {
  const [wallets, today] = await Promise.all([listWallets(), getToday()]);
  return <WalletManager wallets={wallets} today={today} />;
}
