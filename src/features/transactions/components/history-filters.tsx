"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { cn } from "@/lib/utils";
import type { Category, TxType, Wallet } from "@/types/domain";
import { filterHref } from "../filters";

const TYPES: { value: TxType | null; label: string }[] = [
  { value: null, label: "Semua" },
  { value: "expense", label: "Keluar" },
  { value: "income", label: "Masuk" },
  { value: "transfer", label: "Transfer" },
];

const selectClass = "h-10 min-w-0 flex-1 rounded-lg border bg-background px-2 text-sm";

/** Bar filter riwayat: cari, jenis, kategori, dompet. Semua tersimpan di URL. */
export function HistoryFilters({
  base,
  categories,
  wallets,
}: {
  /** Parameter URL saat ini: p, type, cat, wallet, q */
  base: Record<string, string | undefined>;
  categories: Category[];
  wallets: Wallet[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(base.q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Filter yang sedang diminta (termasuk yang belum dikonfirmasi server). Pencarian yang tertunda
  // (debounce) digabung ke sini, jadi tidak menimpa filter yang diklik sesudahnya.
  const intended = useRef(base);
  // Nilai q yang terakhir kita kirim ke URL, untuk membedakan perubahan dari luar (tombol Back)
  const [sentQ, setSentQ] = useState(base.q ?? "");
  const [seenBaseQ, setSeenBaseQ] = useState(base.q ?? "");

  // Setelah semua navigasi selesai, URL (base) kembali jadi sumber kebenaran
  useEffect(() => {
    if (!pending) intended.current = base;
  }, [base, pending]);
  useEffect(() => () => clearTimeout(timer.current), []);

  // URL berubah dari luar (Back/Forward, link) → samakan isi kolom cari
  if ((base.q ?? "") !== seenBaseQ) {
    setSeenBaseQ(base.q ?? "");
    if ((base.q ?? "") !== sentQ) {
      setSentQ(base.q ?? "");
      setQ(base.q ?? "");
    }
  }

  const go = (changes: Record<string, string | null>) => {
    if ("q" in changes) setSentQ(changes.q ?? "");
    intended.current = { ...intended.current, ...Object.fromEntries(Object.entries(changes).map(([k, v]) => [k, v ?? undefined])) };
    // Ganti filter → kembali ke halaman pertama (n dihapus)
    startTransition(() => router.replace(filterHref(intended.current, { n: null }), { scroll: false }));
  };

  function onSearch(value: string) {
    setQ(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ q: value.trim() || null }), 400);
  }

  const type = (base.type as TxType | undefined) ?? null;
  const catOptions = categories.filter((c) => !c.isArchived || c.id === base.cat);
  const walletOptions = wallets.filter((w) => !w.isArchived || w.id === base.wallet);
  const active = Boolean(base.type || base.cat || base.wallet || base.q);

  return (
    <div className={cn("flex flex-col gap-2", pending && "opacity-70")} aria-busy={pending}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          clearTimeout(timer.current);
          go({ q: q.trim() || null });
        }}
        className="relative"
      >
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Cari catatan atau kategori…"
          aria-label="Cari transaksi"
          maxLength={60}
          className="h-11 w-full rounded-full border bg-background pr-10 pl-9 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:appearance-none"
        />
        {q && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Hapus pencarian"
            className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-full hover:bg-muted"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </form>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="group" aria-label="Jenis transaksi">
        {TYPES.map((t) => (
          <button
            key={t.label}
            type="button"
            aria-pressed={type === t.value}
            onClick={() => go({ type: t.value })}
            className={cn(
              "min-h-9 shrink-0 rounded-full border px-4 text-sm",
              type === t.value ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <select
          aria-label="Filter kategori"
          value={base.cat ?? ""}
          onChange={(e) => go({ cat: e.target.value || null })}
          className={selectClass}
        >
          <option value="">Semua kategori</option>
          <optgroup label="Pengeluaran">
            {catOptions.filter((c) => c.kind === "expense").map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </optgroup>
          <optgroup label="Pemasukan">
            {catOptions.filter((c) => c.kind === "income").map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </optgroup>
        </select>
        <select
          aria-label="Filter dompet"
          value={base.wallet ?? ""}
          onChange={(e) => go({ wallet: e.target.value || null })}
          className={selectClass}
        >
          <option value="">Semua dompet</option>
          {walletOptions.map((w) => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>
      </div>

      {active && (
        <button
          type="button"
          onClick={() => {
            clearTimeout(timer.current);
            setQ("");
            setSentQ("");
            intended.current = { p: base.p };
            startTransition(() => router.replace(filterHref({ p: base.p }, {}), { scroll: false }));
          }}
          className="self-start text-sm font-medium underline-offset-4 hover:underline"
        >
          Reset filter
        </button>
      )}
    </div>
  );
}
