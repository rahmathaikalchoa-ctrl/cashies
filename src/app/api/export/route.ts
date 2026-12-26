import type { NextRequest } from "next/server";
import { buildCsv, exportFilename, toExportRows } from "@/features/export/format";
import { buildXlsx } from "@/features/export/xlsx";
import { listCategories } from "@/features/categories/queries";
import { getProfile } from "@/features/profile/queries";
import { listTransactionsForExport } from "@/features/transactions/queries";
import { listWallets } from "@/features/wallets/queries";
import { getPeriodRange, isValidPeriod } from "@/lib/period";
import { getToday } from "@/lib/today";

/**
 * Unduh transaksi: /api/export?scope=2026-12&format=xlsx  atau  ?scope=all&format=csv
 * Sesi dicek proxy.ts + requireUser di setiap query; data dibatasi RLS.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const scope = params.get("scope") ?? "all";
  const format = params.get("format") === "csv" ? "csv" : "xlsx";
  if (scope !== "all" && !isValidPeriod(scope)) {
    return new Response("Parameter scope tidak valid", { status: 400 });
  }

  const [profile, today] = await Promise.all([getProfile(), getToday()]);
  const range = scope === "all" ? undefined : getPeriodRange(scope, profile.monthStartDay);
  const [transactions, wallets, categories] = await Promise.all([
    listTransactionsForExport(range),
    listWallets(),
    listCategories(),
  ]);
  const rows = toExportRows(transactions, wallets, categories);
  const filename = exportFilename(scope, today, format);

  const headers = {
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };

  if (format === "csv") {
    return new Response(buildCsv(rows), { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } });
  }
  const body = await buildXlsx(rows, wallets, new Date().toISOString());
  return new Response(body, {
    headers: { ...headers, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  });
}
