import { z } from "zod";
import { MAX_AMOUNT } from "@/lib/money";

const amount = z
  .number({ error: "Nominal wajib diisi" })
  .int("Nominal harus bilangan bulat")
  .positive("Nominal harus lebih dari 0")
  .max(MAX_AMOUNT, "Nominal terlalu besar");
const id = z.string().min(1, "Wajib dipilih");
/** "YYYY-MM-DD" yang tanggalnya benar-benar ada (menolak mis. 2026-02-31). */
export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid")
  .refine((s) => {
    const [y, m, d] = s.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  }, "Tanggal tidak valid");
const occurredAt = isoDate;
const note = z
  .string()
  .trim()
  .max(200, "Catatan maksimal 200 karakter")
  .optional()
  .transform((v) => (v ? v : null));

export const transactionSchema = z
  .discriminatedUnion("type", [
    z.object({ type: z.literal("expense"), amount, walletId: id, categoryId: id, occurredAt, note }),
    z.object({ type: z.literal("income"), amount, walletId: id, categoryId: id, occurredAt, note }),
    z.object({ type: z.literal("transfer"), amount, walletId: id, toWalletId: id, occurredAt, note }),
  ])
  .refine((v) => v.type !== "transfer" || v.walletId !== v.toWalletId, {
    message: "Dompet asal dan tujuan harus berbeda",
    path: ["toWalletId"],
  });

export type TransactionInput = z.input<typeof transactionSchema>;
export type TransactionData = z.output<typeof transactionSchema>;

/** Bentuk baris database dari input tervalidasi. */
export function toTransactionRow(data: TransactionData) {
  return {
    type: data.type,
    amount: data.amount,
    wallet_id: data.walletId,
    to_wallet_id: data.type === "transfer" ? data.toWalletId : null,
    category_id: data.type === "transfer" ? null : data.categoryId,
    occurred_at: data.occurredAt,
    note: data.note,
  };
}
