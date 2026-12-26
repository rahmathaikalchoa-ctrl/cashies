import type { Metadata } from "next";
import { Suspense } from "react";
import { MonthPicker } from "@/components/layout/month-picker";
import { PageHeader } from "@/components/layout/page-header";
import { BudgetManager, type BudgetRow } from "@/features/budgets/components/budget-manager";
import { listBudgets } from "@/features/budgets/queries";
import { listCategories } from "@/features/categories/queries";
import { getMonthlySummary } from "@/features/dashboard/queries";
import { getProfile } from "@/features/profile/queries";
import { currentPeriod, isValidPeriod } from "@/lib/period";
import { getToday } from "@/lib/today";

export const metadata: Metadata = { title: "Anggaran" };

export default function BudgetsPage({ searchParams }: PageProps<"/anggaran">) {
  return (
    <>
      <PageHeader title="Anggaran" />
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" aria-busy="true" />}>
        <Budgets searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Budgets({ searchParams }: { searchParams: PageProps<"/anggaran">["searchParams"] }) {
  const [{ p }, profile, today] = await Promise.all([searchParams, getProfile(), getToday()]);
  const period = isValidPeriod(p) ? p : currentPeriod(profile.monthStartDay, today);
  const [budgets, categories, summary] = await Promise.all([
    listBudgets(),
    listCategories(),
    getMonthlySummary(period, profile.monthStartDay),
  ]);

  const budgetBy = new Map(budgets.map((b) => [b.categoryId, b.amount]));
  const spentBy = new Map(summary.byCategory.map((c) => [c.categoryId, c.total]));
  // Kategori pengeluaran yang bisa dianggarkan: bukan sistem; yang diarsip hanya bila masih punya anggaran
  const rows: BudgetRow[] = categories
    .filter((c) => c.kind === "expense" && !c.isSystem && (!c.isArchived || budgetBy.has(c.id)))
    .map((c) => ({ category: c, amount: budgetBy.get(c.id) ?? null, spent: spentBy.get(c.id) ?? 0 }));

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <MonthPicker period={period} monthStartDay={profile.monthStartDay} basePath="/anggaran" />
      <BudgetManager rows={rows} />
    </div>
  );
}
