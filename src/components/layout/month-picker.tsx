import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatPeriodLabel, shiftPeriod, type Period } from "@/lib/period";

/** Pemilih bulan: ‹ Nov 2026 ›. Periode disimpan di URL (?p=YYYY-MM) supaya bisa dibagikan/di-refresh. */
export function MonthPicker({
  period,
  monthStartDay,
  basePath,
  keep,
}: {
  period: Period;
  monthStartDay: number;
  basePath: string;
  /** Parameter URL lain yang ikut dibawa saat ganti bulan (mis. filter riwayat). */
  keep?: Record<string, string | undefined>;
}) {
  const href = (p: Period) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(keep ?? {})) if (v) params.set(k, v);
    params.set("p", p);
    return `${basePath}?${params}`;
  };
  return (
    <div className="flex items-center justify-between gap-2">
      <Link href={href(shiftPeriod(period, -1))} aria-label="Bulan sebelumnya" className="flex size-11 items-center justify-center rounded-full hover:bg-muted">
        <ChevronLeft className="size-5" aria-hidden />
      </Link>
      <p className="text-base font-semibold" aria-live="polite">{formatPeriodLabel(period, monthStartDay)}</p>
      <Link href={href(shiftPeriod(period, 1))} aria-label="Bulan berikutnya" className="flex size-11 items-center justify-center rounded-full hover:bg-muted">
        <ChevronRight className="size-5" aria-hidden />
      </Link>
    </div>
  );
}
