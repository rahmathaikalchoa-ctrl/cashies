import { formatDayHeader } from "@/lib/format-date";
import { formatRupiah } from "@/lib/money";
import type { Transaction } from "@/types/domain";
import { TransactionItem, type Lookups } from "./transaction-item";

/** Daftar transaksi dikelompokkan per tanggal, dengan selisih harian (transfer tidak dihitung). */
export function TransactionList({
  transactions,
  lookups,
  today,
  from,
}: {
  transactions: Transaction[];
  lookups: Lookups;
  today: string;
  from?: string;
}) {
  const groups = new Map<string, Transaction[]>();
  for (const t of transactions) groups.set(t.occurredAt, [...(groups.get(t.occurredAt) ?? []), t]);

  return (
    <div className="flex flex-col gap-4">
      {[...groups.entries()].map(([date, txs]) => {
        const net = txs.reduce(
          (s, t) => s + (t.type === "income" ? t.amount : t.type === "expense" ? -t.amount : 0),
          0,
        );
        return (
          <section key={date} aria-label={formatDayHeader(date, today)}>
            <div className="flex items-baseline justify-between border-b pb-1">
              <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{formatDayHeader(date, today)}</h2>
              <span className="text-xs tabular-nums text-muted-foreground">{formatRupiah(net, { sign: true })}</span>
            </div>
            <ul className="divide-y">
              {txs.map((t) => (
                <li key={t.id}>
                  <TransactionItem tx={t} lookups={lookups} from={from} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
