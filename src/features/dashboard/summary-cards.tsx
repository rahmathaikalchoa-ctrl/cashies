import { formatRupiah } from "@/lib/money";
import type { MonthlySummary } from "@/types/database";

/** Kartu masuk / keluar / selisih. Selalu pakai label + tanda, tidak hanya warna. */
export function SummaryCards({ summary }: { summary: MonthlySummary }) {
  return (
    <section aria-label="Ringkasan bulan ini" className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      <div className="col-span-2 rounded-2xl lg:col-span-1 bg-primary p-4 text-primary-foreground">
        <p className="text-sm opacity-80">Selisih</p>
        <p className="text-2xl font-bold tabular-nums lg:text-3xl">{formatRupiah(summary.net, { sign: true })}</p>
        <p className="text-xs opacity-80">{summary.net >= 0 ? "Surplus" : "Defisit"}</p>
      </div>
      <div className="rounded-2xl border p-4">
        <p className="text-sm text-muted-foreground">Masuk</p>
        <p className="text-lg font-semibold tabular-nums lg:text-2xl text-emerald-700">+{formatRupiah(summary.income)}</p>
      </div>
      <div className="rounded-2xl border p-4">
        <p className="text-sm text-muted-foreground">Keluar</p>
        <p className="text-lg font-semibold tabular-nums lg:text-2xl text-rose-700">−{formatRupiah(summary.expense)}</p>
      </div>
    </section>
  );
}
