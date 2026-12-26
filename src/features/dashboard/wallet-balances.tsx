import Link from "next/link";
import { listWallets } from "@/features/wallets/queries";
import { EntityIcon } from "@/lib/icons";
import { formatRupiah } from "@/lib/money";

/** Saldo semua dompet aktif (saldo saat ini, tidak mengikuti bulan terpilih). */
export async function WalletBalances() {
  const wallets = (await listWallets()).filter((w) => !w.isArchived);
  const total = wallets.reduce((sum, w) => sum + w.balance, 0);

  return (
    <section aria-labelledby="saldo-heading" className="rounded-2xl border p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 id="saldo-heading" className="text-sm font-medium text-muted-foreground">Saldo semua dompet</h2>
        <p className="font-semibold tabular-nums">{formatRupiah(total)}</p>
      </div>
      <ul className="divide-y">
        {wallets.map((w) => (
          <li key={w.id}>
            <Link href="/dompet" className="flex min-h-11 items-center gap-3 py-1.5 text-sm">
              <EntityIcon icon={w.icon} color={w.color} size="sm" />
              <span className="flex-1">{w.name}</span>
              <span className="tabular-nums">{formatRupiah(w.balance)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
