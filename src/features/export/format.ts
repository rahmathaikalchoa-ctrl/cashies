import type { Category, Transaction, TxType, Wallet } from "@/types/domain";

/**
 * Ekspor transaksi (juga dipakai sebagai backup manual).
 * Fungsi di sini murni (tanpa I/O) supaya mudah dites.
 */

export const TX_TYPE_LABEL: Record<TxType, string> = {
  income: "Pemasukan",
  expense: "Pengeluaran",
  transfer: "Transfer",
};

export const EXPORT_HEADERS = [
  "Tanggal",
  "Jenis",
  "Nominal",
  "Kategori",
  "Dompet",
  "Dompet tujuan",
  "Catatan",
  "Dicatat (WIB)",
] as const;

export type ExportRow = {
  date: string; // YYYY-MM-DD
  type: string;
  /** Selalu positif; arah uang dibaca dari kolom Jenis. */
  amount: number;
  category: string;
  wallet: string;
  toWallet: string;
  note: string;
  /** Waktu dicatat, WIB: "YYYY-MM-DD HH:mm" */
  createdAt: string;
};

/** Timestamp ISO → "YYYY-MM-DD HH:mm" di Asia/Jakarta (UTC+7, tanpa DST). */
export function formatJakartaDateTime(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  return new Date(t + 7 * 60 * 60 * 1000).toISOString().slice(0, 16).replace("T", " ");
}

/** Ubah transaksi jadi baris ekspor, urut dari tanggal terlama (enak dibaca di Excel). */
export function toExportRows(transactions: Transaction[], wallets: Wallet[], categories: Category[]): ExportRow[] {
  const walletName = new Map(wallets.map((w) => [w.id, w.name]));
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  return [...transactions]
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt) || a.createdAt.localeCompare(b.createdAt))
    .map((t) => ({
      date: t.occurredAt,
      type: TX_TYPE_LABEL[t.type],
      amount: t.amount,
      category: t.categoryId ? (categoryName.get(t.categoryId) ?? "") : "",
      wallet: walletName.get(t.walletId) ?? "",
      toWallet: t.toWalletId ? (walletName.get(t.toWalletId) ?? "") : "",
      note: t.note ?? "",
      createdAt: formatJakartaDateTime(t.createdAt),
    }));
}

/**
 * Cegah CSV/formula injection: teks yang diawali = + - @ (atau tab/CR) bisa dijalankan
 * sebagai rumus oleh Excel/Sheets. Diberi awalan apostrof supaya dibaca sebagai teks.
 */
export function neutralizeFormula(text: string): string {
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

/** Satu sel CSV dengan pemisah `;`. */
export function csvCell(value: string | number): string {
  if (typeof value === "number") return String(value);
  const safe = neutralizeFormula(value);
  return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * CSV ramah Excel Indonesia: pemisah `;` (Excel locale id-ID memakai `;` sebagai list
 * separator), BOM UTF-8 agar huruf non-ASCII terbaca, dan baris CRLF.
 */
export function buildCsv(rows: ExportRow[]): string {
  const lines = [
    EXPORT_HEADERS.join(";"),
    ...rows.map((r) =>
      [r.date, r.type, r.amount, r.category, r.wallet, r.toWallet, r.note, r.createdAt].map(csvCell).join(";"),
    ),
  ];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

/** Nama file unduhan: "cashies-2026-12.xlsx" atau "cashies-semua-2026-12-27.csv". */
export function exportFilename(scope: string, today: string, ext: "csv" | "xlsx"): string {
  return scope === "all" ? `cashies-semua-${today}.${ext}` : `cashies-${scope}.${ext}`;
}
