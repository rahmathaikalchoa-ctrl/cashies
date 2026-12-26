import { CircleCheck, CircleAlert, TriangleAlert } from "lucide-react";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";
import { budgetStatus, type BudgetLevel } from "../status";

const BAR: Record<BudgetLevel, string> = {
  ok: "bg-foreground/70",
  warning: "bg-amber-500",
  over: "bg-red-600",
};

const ICON: Record<BudgetLevel, React.ReactNode> = {
  ok: <CircleCheck className="size-3.5 text-muted-foreground" aria-hidden />,
  warning: <TriangleAlert className="size-3.5 text-amber-600" aria-hidden />,
  over: <CircleAlert className="size-3.5 text-red-600" aria-hidden />,
};

/**
 * Bar progres anggaran. Status tidak hanya lewat warna: selalu ada ikon + label + persen,
 * dan nominal sisa/lewat tertulis.
 */
export function BudgetProgress({ spent, amount }: { spent: number; amount: number }) {
  const s = budgetStatus(spent, amount);
  return (
    <div className="flex flex-col gap-1.5">
      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(s.percent, 100)}
        aria-label={`Terpakai ${s.percent}% dari anggaran`}
      >
        <div className={cn("h-full rounded-full", BAR[s.level])} style={{ width: `${s.fill}%` }} />
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1 text-muted-foreground">
          {ICON[s.level]}
          <span className={cn(s.level !== "ok" && "font-medium text-foreground")}>{s.label}</span>
          <span className="tabular-nums">· {s.percent}%</span>
        </span>
        <span className="tabular-nums text-muted-foreground">
          {s.remaining >= 0 ? `sisa ${formatRupiah(s.remaining)}` : `lewat ${formatRupiah(-s.remaining)}`}
        </span>
      </div>
    </div>
  );
}
