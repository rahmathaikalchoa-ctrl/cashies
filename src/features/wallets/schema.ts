import { z } from "zod";
import { isoDate } from "@/features/transactions/schema";
import { MAX_AMOUNT } from "@/lib/money";

export const walletSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Nama dompet wajib diisi").max(50, "Maksimal 50 karakter"),
  type: z.enum(["cash", "bank", "ewallet"]),
  initialBalance: z.number().int("Harus bilangan bulat").min(-MAX_AMOUNT).max(MAX_AMOUNT),
  icon: z.string().max(40).nullable(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
});
export type WalletInput = z.input<typeof walletSchema>;

export const adjustBalanceSchema = z.object({
  walletId: z.string().min(1),
  targetBalance: z.number().int().min(-MAX_AMOUNT).max(MAX_AMOUNT),
  occurredAt: isoDate,
});
