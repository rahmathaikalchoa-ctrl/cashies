"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AmountInput } from "@/components/amount-input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EntityIcon } from "@/lib/icons";
import { formatRupiah } from "@/lib/money";
import type { Category } from "@/types/domain";
import { deleteBudget, upsertBudget } from "../actions";
import { budgetStatus } from "../status";
import { BudgetProgress } from "./budget-progress";

export type BudgetRow = { category: Category; amount: number | null; spent: number };

/** Daftar anggaran periode terpilih + kategori yang belum punya anggaran. */
export function BudgetManager({ rows }: { rows: BudgetRow[] }) {
  const [editing, setEditing] = useState<BudgetRow | null>(null);

  const withBudget = rows
    .filter((r) => r.amount !== null)
    // Paling kritis di atas: persen terpakai terbesar dulu
    .sort((a, b) => budgetStatus(b.spent, b.amount!).percent - budgetStatus(a.spent, a.amount!).percent);
  const without = rows.filter((r) => r.amount === null);
  const totalBudget = withBudget.reduce((s, r) => s + r.amount!, 0);
  const totalSpent = withBudget.reduce((s, r) => s + r.spent, 0);

  return (
    <div className="flex flex-col gap-4">
      {withBudget.length > 0 ? (
        <>
          <section aria-label="Total anggaran" className="rounded-2xl border p-4">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <p className="text-sm text-muted-foreground">Total terpakai</p>
              <p className="text-sm tabular-nums">
                <span className="text-lg font-semibold">{formatRupiah(totalSpent)}</span>
                <span className="text-muted-foreground"> / {formatRupiah(totalBudget)}</span>
              </p>
            </div>
            <BudgetProgress spent={totalSpent} amount={totalBudget} />
          </section>

          <ul className="flex flex-col gap-2 md:grid md:grid-cols-2 md:gap-3">
            {withBudget.map((r) => (
              <li key={r.category.id}>
                <button
                  type="button"
                  onClick={() => setEditing(r)}
                  className="flex w-full flex-col gap-3 rounded-2xl border p-4 text-left hover:bg-muted/40"
                  aria-label={`Ubah anggaran ${r.category.name}`}
                >
                  <span className="flex items-center gap-3">
                    <EntityIcon icon={r.category.icon} color={r.category.color} />
                    <span className="flex-1 text-sm font-medium">{r.category.name}</span>
                    <span className="text-sm tabular-nums">
                      {formatRupiah(r.spent)}
                      <span className="text-muted-foreground"> / {formatRupiah(r.amount!)}</span>
                    </span>
                  </span>
                  <BudgetProgress spent={r.spent} amount={r.amount!} />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Belum ada anggaran</p>
          <p>Pasang batas per kategori. Anggaran berlaku tiap bulan sampai kamu ubah.</p>
        </div>
      )}

      {without.length > 0 && (
        <section aria-labelledby="tanpa-anggaran" className="flex flex-col gap-2">
          <h2 id="tanpa-anggaran" className="text-sm font-medium text-muted-foreground">Belum dianggarkan</h2>
          <ul className="divide-y rounded-2xl border md:grid md:grid-cols-2 md:divide-y-0">
            {without.map((r) => (
              <li key={r.category.id}>
                <button
                  type="button"
                  onClick={() => setEditing(r)}
                  className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-muted/40"
                >
                  <EntityIcon icon={r.category.icon} color={r.category.color} size="sm" />
                  <span className="flex-1 text-sm">{r.category.name}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {r.spent > 0 ? `terpakai ${formatRupiah(r.spent)}` : ""}
                  </span>
                  <Plus className="size-4 text-muted-foreground" aria-label={`Pasang anggaran ${r.category.name}`} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-md overflow-y-auto rounded-t-2xl">
          {editing && <BudgetForm key={editing.category.id} row={editing} onDone={() => setEditing(null)} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function BudgetForm({ row, onDone }: { row: BudgetRow; onDone: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [amount, setAmount] = useState<number | null>(row.amount);
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> }>) {
    setError(null);
    startTransition(async () => {
      const res = await action();
      if (!res.ok) return setError(res.fieldErrors?.amount?.[0] ?? res.error);
      router.refresh();
      onDone();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => upsertBudget({ categoryId: row.category.id, amount: amount ?? Number.NaN }));
      }}
      className="flex flex-col gap-5 p-4 pt-0"
    >
      <SheetHeader className="px-0">
        <SheetTitle className="flex items-center gap-2">
          <EntityIcon icon={row.category.icon} color={row.category.color} size="sm" />
          Anggaran {row.category.name}
        </SheetTitle>
      </SheetHeader>
      <AmountInput label="Batas per bulan" value={amount} onChange={setAmount} autoFocus />
      <p className="-mt-2 text-xs text-muted-foreground">
        Berlaku untuk setiap periode sampai diubah. Periode ini sudah terpakai {formatRupiah(row.spent)}.
      </p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="h-12" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
      {row.amount !== null && (
        <Button
          type="button"
          variant="ghost"
          className="h-11 text-destructive"
          disabled={pending}
          onClick={() => run(() => deleteBudget(row.category.id))}
        >
          Hapus anggaran
        </Button>
      )}
    </form>
  );
}
