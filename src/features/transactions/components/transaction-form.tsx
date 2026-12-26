"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { AmountInput } from "@/components/amount-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EntityIcon } from "@/lib/icons";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Category, Transaction, TxType, Wallet } from "@/types/domain";
import { createTransaction, updateTransaction } from "../actions";
import type { TransactionInput } from "../schema";

const TABS: { type: TxType; label: string }[] = [
  { type: "expense", label: "Keluar" },
  { type: "income", label: "Masuk" },
  { type: "transfer", label: "Transfer" },
];

type FieldErrors = Record<string, string[] | undefined>;

export type TransactionFormProps = {
  wallets: Wallet[];
  categories: Category[];
  categoryUsage: Record<string, number>;
  defaultWalletId: string | null;
  today: string;
  yesterday: string;
  initial?: Transaction;
  initialType?: TxType;
  returnTo: string;
  /** Konten tambahan di bawah form, mis. tombol hapus. */
  extra?: React.ReactNode;
};

function Chip({
  selected,
  onClick,
  children,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        "flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm transition-colors",
        selected ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

export function TransactionForm({
  wallets,
  categories,
  categoryUsage,
  defaultWalletId,
  today,
  yesterday,
  initial,
  initialType = "expense",
  returnTo,
  extra,
}: TransactionFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Dompet aktif + dompet yang sedang dipakai transaksi ini (walau sudah diarsip)
  const walletOptions = wallets.filter(
    (w) => !w.isArchived || w.id === initial?.walletId || w.id === initial?.toWalletId,
  );
  const firstWallet = walletOptions.find((w) => w.id === defaultWalletId)?.id ?? walletOptions[0]?.id ?? "";

  const [type, setType] = useState<TxType>(initial?.type ?? initialType);
  const [amount, setAmount] = useState<number | null>(initial?.amount ?? null);
  const [walletId, setWalletId] = useState(initial?.walletId ?? firstWallet);
  const [toWalletId, setToWalletId] = useState(
    initial?.toWalletId ?? walletOptions.find((w) => w.id !== (initial?.walletId ?? firstWallet))?.id ?? "",
  );
  const [categoryId, setCategoryId] = useState<string | null>(initial?.categoryId ?? null);
  const [occurredAt, setOccurredAt] = useState(initial?.occurredAt ?? today);
  const [note, setNote] = useState(initial?.note ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  // Kategori yang sering dipakai tampil duluan; kategori sistem tidak dipilih manual
  const categoryOptions = useMemo(() => {
    if (type === "transfer") return [];
    return categories
      .filter((c) => c.kind === type && !c.isSystem && (!c.isArchived || c.id === initial?.categoryId))
      .sort((a, b) => (categoryUsage[b.id] ?? 0) - (categoryUsage[a.id] ?? 0));
  }, [categories, categoryUsage, type, initial?.categoryId]);

  const lockedSystemCategory = initial?.categoryId
    ? categories.find((c) => c.id === initial.categoryId && c.isSystem)
    : undefined;

  function changeType(next: TxType) {
    setType(next);
    setErrors({});
    if (next !== type && !lockedSystemCategory) setCategoryId(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError(null);

    const base = { amount: amount ?? Number.NaN, walletId, occurredAt, note };
    const input: TransactionInput =
      type === "transfer"
        ? { ...base, type, toWalletId }
        : { ...base, type, categoryId: categoryId ?? "" };

    startTransition(async () => {
      const res = initial ? await updateTransaction(initial.id, input) : await createTransaction(input);
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.fieldErrors ? null : res.error);
        return;
      }
      router.push(returnTo);
    });
  }

  if (walletOptions.length === 0) {
    return <p className="text-sm text-muted-foreground">Buat dompet dulu di menu Dompet sebelum mencatat transaksi.</p>;
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6 pb-24 md:max-w-xl md:pb-0" noValidate>
      {!lockedSystemCategory && (
        <div role="tablist" aria-label="Jenis transaksi" className="grid grid-cols-3 rounded-full bg-muted p-1">
          {TABS.map((t) => (
            <button
              key={t.type}
              type="button"
              role="tab"
              aria-selected={type === t.type}
              onClick={() => changeType(t.type)}
              disabled={t.type === "transfer" && walletOptions.length < 2}
              className={cn(
                "min-h-10 rounded-full text-sm font-medium transition-colors disabled:opacity-40",
                type === t.type ? "bg-background shadow-sm" : "text-muted-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <AmountInput value={amount} onChange={setAmount} error={errors.amount?.[0]} autoFocus={!initial} />

      {lockedSystemCategory ? (
        <p className="rounded-xl bg-muted p-3 text-sm">
          Transaksi <strong>Penyesuaian Saldo</strong> ({type === "income" ? "menambah" : "mengurangi"} saldo). Tidak
          dihitung di ringkasan masuk/keluar.
        </p>
      ) : (
        type !== "transfer" && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm text-muted-foreground">Kategori</legend>
            <div className="grid grid-cols-4 gap-2">
              {categoryOptions.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={categoryId === c.id}
                  onClick={() => setCategoryId(c.id)}
                  className={cn(
                    "flex min-h-18 flex-col items-center justify-center gap-1 rounded-xl border p-1 text-xs transition-colors",
                    categoryId === c.id ? "border-foreground bg-muted font-medium" : "border-transparent hover:bg-muted",
                  )}
                >
                  <EntityIcon icon={c.icon} color={c.color} />
                  <span className="line-clamp-1">{c.name}</span>
                </button>
              ))}
            </div>
            {errors.categoryId && <p className="text-sm text-destructive">Pilih kategori</p>}
          </fieldset>
        )
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm text-muted-foreground">{type === "transfer" ? "Dari dompet" : "Dompet"}</legend>
        <div className="flex flex-wrap gap-2">
          {walletOptions.map((w) => (
            <Chip
              key={w.id}
              selected={walletId === w.id}
              onClick={() => {
                setWalletId(w.id);
                if (toWalletId === w.id) setToWalletId(walletOptions.find((x) => x.id !== w.id)?.id ?? "");
              }}
              label={`${w.name}, saldo ${formatRupiah(w.balance)}`}
            >
              {w.name}
            </Chip>
          ))}
        </div>
      </fieldset>

      {type === "transfer" && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm text-muted-foreground">Ke dompet</legend>
          <div className="flex flex-wrap gap-2">
            {walletOptions
              .filter((w) => w.id !== walletId)
              .map((w) => (
                <Chip key={w.id} selected={toWalletId === w.id} onClick={() => setToWalletId(w.id)}>
                  {w.name}
                </Chip>
              ))}
          </div>
          {errors.toWalletId && <p className="text-sm text-destructive">{errors.toWalletId[0]}</p>}
        </fieldset>
      )}

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm text-muted-foreground">Tanggal</legend>
        <div className="flex flex-wrap items-center gap-2">
          <Chip selected={occurredAt === today} onClick={() => setOccurredAt(today)}>Hari ini</Chip>
          <Chip selected={occurredAt === yesterday} onClick={() => setOccurredAt(yesterday)}>Kemarin</Chip>
          <Input
            type="date"
            aria-label="Pilih tanggal"
            value={occurredAt}
            onChange={(e) => e.target.value && setOccurredAt(e.target.value)}
            className="h-11 w-auto"
          />
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="note" className="text-sm text-muted-foreground">Catatan (opsional)</label>
        <Input
          id="note"
          value={note}
          maxLength={200}
          onChange={(e) => setNote(e.target.value)}
          placeholder="mis. makan siang"
          className="h-11"
        />
      </div>

      {formError && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      {extra}

      {/* HP: bar tetap di bawah layar. Laptop/PC: tombol biasa di akhir form. */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t bg-background p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:static md:z-auto md:border-0 md:bg-transparent md:p-0">
        <div className="mx-auto flex max-w-md gap-2 md:mx-0 md:max-w-none">
          <Button type="button" variant="outline" className="h-12 flex-1" onClick={() => router.push(returnTo)}>
            Batal
          </Button>
          <Button type="submit" className="h-12 flex-[2]" disabled={pending}>
            {pending ? "Menyimpan…" : initial ? "Simpan perubahan" : "Simpan"}
          </Button>
        </div>
      </div>
    </form>
  );
}
