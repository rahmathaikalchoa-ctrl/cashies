import Link from "next/link";
import { listCategories } from "@/features/categories/queries";
import { EntityIcon } from "@/lib/icons";
import { formatRupiah } from "@/lib/money";
import type { MonthlySummary } from "@/types/database";
import { listBudgets } from "../queries";
import { budgetStatus } from "../status";
import { BudgetProgress } from "./budget-progress";

/** Dashboard: anggaran yang terpakai ≥ 80% di periode terpilih. Tidak tampil bila semua aman. */
export async function BudgetAlerts({ summary, period }: { summary: MonthlySummary; period: string }) {
  const [budgets, categories] = await Promise.all([listBudgets(), listCategories()]);
  const spentBy = new Map(summary.byCategory.map((c) => [c.categoryId, c.total]));
  const categoryBy = new Map(categories.map((c) => [c.id, c]));

  const alerts = budgets
    .map((b) => ({ ...b, category: categoryBy.get(b.categoryId), spent: spentBy.get(b.categoryId) ?? 0 }))
    .filter((b) => b.category && budgetStatus(b.spent, b.amount).level !== "ok")
    .sort((a, b) => budgetStatus(b.spent, b.amount).percent - budgetStatus(a.spent, a.amount).percent);

  if (alerts.length === 0) return null;

  return (
    <section aria-labelledby="anggaran-heading" className="rounded-2xl border p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="anggaran-heading" className="text-sm font-medium text-muted-foreground">Anggaran perlu perhatian</h2>
        <Link href={`/anggaran?p=${period}`} className="text-sm font-medium underline-offset-4 hover:underline">
          Lihat semua
        </Link>
      </div>
      <ul className="flex flex-col gap-4">
        {alerts.map((a) => (
          <li key={a.categoryId} className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm">
              <EntityIcon icon={a.category!.icon} color={a.category!.color} size="sm" />
              <span className="flex-1">{a.category!.name}</span>
              <span className="tabular-nums">
                {formatRupiah(a.spent)}
                <span className="text-muted-foreground"> / {formatRupiah(a.amount)}</span>
              </span>
            </div>
            <BudgetProgress spent={a.spent} amount={a.amount} />
          </li>
        ))}
      </ul>
    </section>
  );
}
