import { z } from "zod";
import { MAX_AMOUNT } from "@/lib/money";

export const budgetSchema = z.object({
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  amount: z
    .number({ error: "Nominal wajib diisi" })
    .int("Nominal harus bilangan bulat")
    .positive("Anggaran harus lebih dari 0")
    .max(MAX_AMOUNT, "Nominal terlalu besar"),
});
export type BudgetInput = z.input<typeof budgetSchema>;
