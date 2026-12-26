"use client";

import { useId } from "react";
import { formatRupiah, MAX_AMOUNT, parseRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

const QUICK = [10_000, 20_000, 50_000, 100_000];

function groupDigits(n: number) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Input nominal besar dengan keypad angka HP. Mengetik "25000" tampil "25.000";
 * tempel teks "25rb" / "1,5jt" juga dikenali. Nilai selalu rupiah utuh.
 */
export function AmountInput({
  value,
  onChange,
  label = "Nominal",
  error,
  autoFocus,
  allowNegative = false,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  label?: string;
  error?: string;
  autoFocus?: boolean;
  allowNegative?: boolean;
}) {
  const id = useId();
  const negative = allowNegative && value !== null && value < 0;

  function handleText(raw: string) {
    const isNeg = allowNegative && raw.trim().startsWith("-");
    const body = raw.replace(/^\s*-/, "");
    const digitsOnly = body.replace(/[^\d]/g, "");
    let n: number | null;
    if (/[a-z]/i.test(body)) n = parseRupiah(body);
    else n = digitsOnly ? Math.min(Number(digitsOnly), MAX_AMOUNT) : null;
    if (n === null && digitsOnly === "" && !isNeg) return onChange(null);
    onChange(n === null ? null : isNeg ? -n : n);
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm text-muted-foreground">{label}</label>
      <div className={cn("flex items-baseline gap-1 border-b-2 pb-1", error ? "border-destructive" : "border-border focus-within:border-foreground")}>
        <span className="text-2xl font-semibold text-muted-foreground">Rp</span>
        <input
          id={id}
          inputMode={allowNegative ? "text" : "numeric"}
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="0"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          value={value === null ? (negative ? "-" : "") : `${value < 0 ? "-" : ""}${groupDigits(Math.abs(value))}`}
          onChange={(e) => handleText(e.target.value)}
          className="w-full bg-transparent text-4xl font-bold tabular-nums outline-none placeholder:text-muted-foreground/50"
        />
      </div>
      {error && <p id={`${id}-err`} className="text-sm text-destructive">{error}</p>}
      {!allowNegative && (
        <div className="flex flex-wrap gap-2" aria-label="Tambah cepat">
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onChange(Math.min((value ?? 0) + q, MAX_AMOUNT))}
              className="min-h-9 rounded-full border px-3 text-sm hover:bg-muted"
            >
              +{formatRupiah(q).replace("Rp", "")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
