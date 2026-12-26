import { describe, expect, it } from "vitest";
import { buildCsv, csvCell, exportFilename, formatJakartaDateTime, neutralizeFormula, toExportRows } from "@/features/export/format";
import type { Category, Transaction, Wallet } from "@/types/domain";

const wallets: Wallet[] = [
  { id: "w1", name: "Tunai", type: "cash", icon: null, color: null, isArchived: false, initialBalance: 0, balance: 0 },
  { id: "w2", name: "BCA", type: "bank", icon: null, color: null, isArchived: false, initialBalance: 0, balance: 0 },
];
const categories: Category[] = [
  { id: "c1", name: "Makan", kind: "expense", icon: null, color: null, isArchived: false, isSystem: false },
];
const tx = (over: Partial<Transaction>): Transaction => ({
  id: "t", type: "expense", amount: 1000, walletId: "w1", toWalletId: null, categoryId: "c1",
  occurredAt: "2026-12-01", note: null, createdAt: "2026-12-01T01:00:00Z", ...over,
});

describe("toExportRows", () => {
  it("memetakan nama dompet/kategori dan mengurutkan dari tanggal terlama", () => {
    const rows = toExportRows(
      [
        tx({ id: "b", occurredAt: "2026-12-05", note: "nasi" }),
        tx({ id: "a", type: "transfer", categoryId: null, toWalletId: "w2", occurredAt: "2026-12-02", amount: 50000 }),
      ],
      wallets,
      categories,
    );
    expect(rows.map((r) => r.date)).toEqual(["2026-12-02", "2026-12-05"]);
    expect(rows[0]).toMatchObject({ type: "Transfer", wallet: "Tunai", toWallet: "BCA", category: "", amount: 50000 });
    expect(rows[1]).toMatchObject({ type: "Pengeluaran", category: "Makan", note: "nasi" });
  });
});

describe("formatJakartaDateTime", () => {
  it("UTC → WIB, termasuk lewat tengah malam", () => {
    expect(formatJakartaDateTime("2026-12-26T17:23:57.28873+00:00")).toBe("2026-12-27 00:23");
    expect(formatJakartaDateTime("2026-12-01T01:00:00Z")).toBe("2026-12-01 08:00");
  });
});

describe("formula injection", () => {
  it.each(["=HYPERLINK(\"x\")", "+1", "-2+3", "@SUM(A1)", "\tx"])("dinetralkan: %j", (v) => {
    expect(neutralizeFormula(v).startsWith("'")).toBe(true);
  });
  it("teks biasa tidak diubah", () => expect(neutralizeFormula("makan siang")).toBe("makan siang"));
});

describe("csv", () => {
  it("sel berisi ; atau kutip dibungkus kutip", () => {
    expect(csvCell('nasi; "padang"')).toBe('"nasi; ""padang"""');
    expect(csvCell(25000)).toBe("25000");
  });
  it("BOM, header, pemisah ; dan CRLF", () => {
    const csv = buildCsv(toExportRows([tx({ note: "=1+1" })], wallets, categories));
    expect(csv.startsWith("\uFEFFTanggal;Jenis;Nominal")).toBe(true);
    expect(csv).toContain("\r\n2026-12-01;Pengeluaran;1000;Makan;Tunai;;'=1+1;");
  });
  it("nama file", () => {
    expect(exportFilename("2026-12", "2026-12-27", "xlsx")).toBe("cashies-2026-12.xlsx");
    expect(exportFilename("all", "2026-12-27", "csv")).toBe("cashies-semua-2026-12-27.csv");
  });
});
