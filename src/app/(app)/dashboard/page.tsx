import type { Metadata } from "next";
import { Suspense } from "react";
import { MonthPicker } from "@/components/layout/month-picker";
import { PageHeader } from "@/components/layout/page-header";
import { BudgetAlerts } from "@/features/budgets/components/budget-alerts";
import { CategoryBars } from "@/features/dashboard/category-bars";
import { DailySpendChart } from "@/features/dashboard/daily-spend-chart";
import { getMonthlySummary } from "@/features/dashboard/queries";
import { RecentTransactions } from "@/features/dashboard/recent-transactions";
import { SummaryCards } from "@/features/dashboard/summary-cards";
import { WalletBalances } from "@/features/dashboard/wallet-balances";
import { getProfile } from "@/features/profile/queries";
import { currentPeriod, isValidPeriod } from "@/lib/period";
import { getToday } from "@/lib/today";

export const metadata: Metadata = { title: "Dashboard" };

const block = (h: string) => <div className={`${h} animate-pulse rounded-2xl bg-muted`} />;

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <>
      <PageHeader title="Cashies" />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function DashboardContent({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const [{ p }, profile, today] = await Promise.all([searchParams, getProfile(), getToday()]);
  const period = isValidPeriod(p) ? p : currentPeriod(profile.monthStartDay, today);
  const summary = await getMonthlySummary(period, profile.monthStartDay);

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 xl:grid-cols-3">
      <div className="lg:col-span-2 lg:max-w-sm xl:col-span-3">
        <MonthPicker period={period} monthStartDay={profile.monthStartDay} basePath="/dashboard" />
      </div>
      <div className="lg:col-span-2 xl:col-span-3">
        <SummaryCards summary={summary} />
      </div>
      <div className="empty:hidden lg:col-span-2 xl:col-span-3">
        <Suspense fallback={null}>
          <BudgetAlerts summary={summary} period={period} />
        </Suspense>
      </div>
      <CategoryBars summary={summary} />
      <div className="xl:col-span-2">
        <DailySpendChart summary={summary} period={period} monthStartDay={profile.monthStartDay} today={today} />
      </div>
      <Suspense fallback={block("h-32")}>
        <WalletBalances />
      </Suspense>
      <div className="xl:col-span-2">
        <Suspense fallback={block("h-48")}>
          <RecentTransactions />
        </Suspense>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="h-11 animate-pulse rounded-full bg-muted" />
      {block("h-28")}
      <div className="grid grid-cols-2 gap-3">
        {block("h-20")}
        {block("h-20")}
      </div>
      {block("h-48")}
    </div>
  );
}
