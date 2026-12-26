import { formatDayHeader } from "@/lib/format-date";
import { formatRupiah } from "@/lib/money";
import { getPeriodRange, type ISODate, type Period } from "@/lib/period";
import type { MonthlySummary } from "@/types/database";

function eachDay(start: string, end: string): string[] {
  const days: string[] = [];
  const [y, m, d] = start.split("-").map(Number);
  for (let i = 0; ; i++) {
    const iso = new Date(Date.UTC(y, m - 1, d + i)).toISOString().slice(0, 10);
    if (iso > end) break;
    days.push(iso);
  }
  return days;
}

/**
 * Arus keluar harian: satu seri (pengeluaran), kolom tipis dengan ujung membulat dari satu baseline.
 * Gaji tidak digambar di sini supaya skala tidak membuat pengeluaran harian tak terbaca.
 * Hover/fokus setiap kolom memunculkan tanggal + nominal; label garis rata-rata tertulis.
 */
export function DailySpendChart({
  summary,
  period,
  monthStartDay,
  today,
}: {
  summary: MonthlySummary;
  period: Period;
  monthStartDay: number;
  today: ISODate;
}) {
  const { start, end } = getPeriodRange(period, monthStartDay);
  const byDay = new Map(summary.daily.map((d) => [d.date, d.expense]));
  const days = eachDay(start, end).map((date) => ({ date, expense: byDay.get(date) ?? 0 }));
  const max = Math.max(...days.map((d) => d.expense), 0);
  // Rata-rata dibagi hari yang sudah lewat (periode berjalan belum selesai)
  const elapsed = days.filter((d) => d.date <= today).length || days.length;
  const avg = summary.expense > 0 ? Math.round(summary.expense / elapsed) : 0;

  return (
    <section aria-labelledby="harian-heading" className="rounded-2xl border p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="harian-heading" className="text-sm font-medium text-muted-foreground">Pengeluaran harian</h2>
        {avg > 0 && <p className="text-xs text-muted-foreground">rata-rata {formatRupiah(avg)}/hari</p>}
      </div>

      {max === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Belum ada pengeluaran di periode ini.</p>
      ) : (
        <>
          <div className="relative flex h-32 items-end lg:h-44 2xl:h-52 gap-[2px] border-b" role="list" aria-label="Pengeluaran per hari">
            {avg > 0 && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-muted-foreground/60"
                style={{ bottom: `${(avg / max) * 100}%` }}
              />
            )}
            {days.map((d) => {
              const label = `${formatDayHeader(d.date, today)}: ${d.expense ? formatRupiah(d.expense) : "tidak ada pengeluaran"}`;
              return (
                <div
                  key={d.date}
                  role="listitem"
                  tabIndex={d.expense ? 0 : -1}
                  aria-label={label}
                  className="group relative flex h-full flex-1 items-end outline-none"
                >
                  <div
                    className="w-full max-w-6 rounded-t-[4px] bg-foreground/70 group-hover:bg-foreground group-focus-visible:bg-foreground"
                    style={{ height: d.expense ? `${Math.max((d.expense / max) * 100, 3)}%` : 0 }}
                  />
                  {d.expense > 0 && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground shadow-md ring-1 ring-border group-hover:block group-focus-visible:block">
                      <span className="block text-muted-foreground">{formatDayHeader(d.date, today)}</span>
                      <span className="font-semibold tabular-nums">{formatRupiah(d.expense)}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-xs text-muted-foreground" aria-hidden>
            <span>{Number(start.slice(8))}</span>
            <span>{Number(end.slice(8))}</span>
          </div>
        </>
      )}
    </section>
  );
}
