import { EntityIcon } from "@/lib/icons";
import { formatRupiah } from "@/lib/money";
import type { MonthlySummary } from "@/types/database";

const MAX_ROWS = 6;

/**
 * Pengeluaran per kategori: bar horizontal berurutan (terbesar dulu), satu baseline.
 * Lebih mudah dibandingkan daripada donut. Identitas lewat ikon + nama, nilai & persen
 * selalu tertulis, jadi tidak bergantung pada warna. Kategori ke-7 dst digabung "Lainnya".
 */
export function CategoryBars({ summary }: { summary: MonthlySummary }) {
  const rows = summary.byCategory;
  const total = summary.expense;

  if (rows.length === 0 || total === 0) {
    return (
      <section aria-labelledby="kategori-heading" className="rounded-2xl border p-4">
        <h2 id="kategori-heading" className="text-sm font-medium text-muted-foreground">Pengeluaran per kategori</h2>
        <p className="py-6 text-center text-sm text-muted-foreground">Belum ada pengeluaran di periode ini.</p>
      </section>
    );
  }

  const shown = rows.slice(0, MAX_ROWS);
  const rest = rows.slice(MAX_ROWS);
  const items = rest.length
    ? [
        ...shown,
        {
          categoryId: "__other",
          name: `Lainnya (${rest.length} kategori)`,
          icon: "circle-ellipsis",
          color: "#94a3b8",
          total: rest.reduce((s, r) => s + r.total, 0),
        },
      ]
    : shown;
  const max = Math.max(...items.map((i) => i.total));

  return (
    <section aria-labelledby="kategori-heading" className="rounded-2xl border p-4">
      <h2 id="kategori-heading" className="mb-3 text-sm font-medium text-muted-foreground">Pengeluaran per kategori</h2>
      <ul className="flex flex-col gap-3">
        {items.map((c) => {
          const pct = Math.round((c.total / total) * 100);
          return (
            <li key={c.categoryId} className="flex items-center gap-3">
              <EntityIcon icon={c.icon} color={c.color} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate">{c.name}</span>
                  <span className="shrink-0 tabular-nums">
                    {formatRupiah(c.total)} <span className="text-xs text-muted-foreground">{pct}%</span>
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-muted" aria-hidden>
                  <div
                    className="h-2 rounded-full bg-foreground/70"
                    style={{ width: `${Math.max((c.total / max) * 100, 2)}%` }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
