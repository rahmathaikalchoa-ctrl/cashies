/**
 * Utilitas uang. Semua nominal adalah rupiah utuh (integer), tanpa desimal.
 */

export type TxType = "income" | "expense" | "transfer";

/** Batas atas nominal satu transaksi: Rp1 triliun. */
export const MAX_AMOUNT = 1_000_000_000_000;

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * Format ke "Rp1.250.000".
 * `sign: true` menambahkan "+" / "−" (untuk membedakan masuk/keluar tanpa hanya mengandalkan warna).
 */
export function formatRupiah(value: number | bigint, opts: { sign?: boolean } = {}): string {
  const big = typeof value === "bigint" ? value : BigInt(Math.round(value));
  const negative = big < 0n;
  const abs = (negative ? -big : big).toString();
  const body = `Rp${groupThousands(abs)}`;

  if (big === 0n) return body;
  if (opts.sign) return `${negative ? "−" : "+"}${body}`;
  return negative ? `-${body}` : body;
}

const MULTIPLIERS: Record<string, number> = {
  k: 1_000,
  rb: 1_000,
  ribu: 1_000,
  jt: 1_000_000,
  juta: 1_000_000,
};

/**
 * Parse input bebas ke rupiah utuh. Mengembalikan null bila tidak valid.
 * Contoh: "25rb" → 25000, "1,5jt" → 1500000, "Rp1.250.000" → 1250000.
 */
export function parseRupiah(input: string): number | null {
  const s = input.trim().toLowerCase().replace(/^rp\.?/, "").replace(/\s+/g, "");
  if (!s) return null;

  const match = /^([\d.,]+)(k|rb|ribu|jt|juta)?$/.exec(s);
  if (!match) return null;

  const [, num, suffix] = match;
  let value: number;

  if (suffix) {
    // Dengan sufiks: satu pemisah (, atau .) dianggap desimal. "1,5jt", "1.5jt".
    const separators = num.match(/[.,]/g) ?? [];
    if (separators.length > 1) return null;
    value = Number(num.replace(",", ".")) * MULTIPLIERS[suffix];
  } else {
    // Tanpa sufiks: titik/koma = pemisah ribuan, kecuali ",d" / ",dd" di akhir = desimal.
    const decimal = /^(.*),(\d{1,2})$/.exec(num);
    const intPart = decimal ? decimal[1] : num;
    const fracPart = decimal ? decimal[2] : "";
    if (/[.,]/.test(intPart) && !/^\d{1,3}([.,]\d{3})+$/.test(intPart)) return null;
    value = Number(`${intPart.replace(/[.,]/g, "")}.${fracPart || "0"}`);
  }

  if (!Number.isFinite(value) || value <= 0) return null;
  const rounded = Math.round(value);
  if (rounded <= 0 || rounded > MAX_AMOUNT) return null;
  return rounded;
}

/** Efek transaksi terhadap total masuk/keluar: transfer = 0. */
export function signedAmount(type: TxType, amount: number): number {
  if (type === "income") return amount;
  if (type === "expense") return -amount;
  return 0;
}
