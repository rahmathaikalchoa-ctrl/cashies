import { describe, expect, it } from "vitest";
import { toTransactionRow, transactionSchema } from "@/features/transactions/schema";

const base = { amount: 25000, walletId: "w1", occurredAt: "2026-12-26" };

describe("transactionSchema", () => {
  it("pengeluaran valid → baris tanpa dompet tujuan", () => {
    const r = transactionSchema.safeParse({ ...base, type: "expense", categoryId: "c1", note: "  makan  " });
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(toTransactionRow(r.data)).toEqual({
      type: "expense", amount: 25000, wallet_id: "w1", to_wallet_id: null, category_id: "c1",
      occurred_at: "2026-12-26", note: "makan",
    });
  });

  it("catatan kosong disimpan sebagai null", () => {
    const r = transactionSchema.parse({ ...base, type: "income", categoryId: "c1", note: "   " });
    expect(r.note).toBeNull();
  });

  it("kategori wajib untuk pemasukan/pengeluaran", () => {
    expect(transactionSchema.safeParse({ ...base, type: "expense", categoryId: "" }).success).toBe(false);
  });

  it("transfer → tanpa kategori, dompet tujuan wajib & berbeda", () => {
    const ok = transactionSchema.parse({ ...base, type: "transfer", toWalletId: "w2" });
    expect(toTransactionRow(ok)).toMatchObject({ to_wallet_id: "w2", category_id: null });
    const same = transactionSchema.safeParse({ ...base, type: "transfer", toWalletId: "w1" });
    expect(same.success).toBe(false);
  });

  it.each([0, -5, 1.5, Number.NaN, 2e12])("menolak nominal %s", (amount) => {
    expect(transactionSchema.safeParse({ ...base, amount, type: "expense", categoryId: "c1" }).success).toBe(false);
  });

  it("menolak tanggal tidak valid", () => {
    expect(transactionSchema.safeParse({ ...base, occurredAt: "26/12/2026", type: "expense", categoryId: "c1" }).success).toBe(false);
  });

  it.each(["2026-02-31", "2026-13-01", "2026-00-10", "2026-04-31", "26-12-2026"])("tanggal tidak valid ditolak: %s", (occurredAt) => {
    expect(transactionSchema.safeParse({ ...base, occurredAt, type: "expense", categoryId: "c1" }).success).toBe(false);
  });

  it("tanggal kabisat 29 Feb 2028 diterima", () => {
    expect(transactionSchema.safeParse({ ...base, occurredAt: "2028-02-29", type: "expense", categoryId: "c1" }).success).toBe(true);
  });
});
