import { z } from "zod";

export const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Nama kategori wajib diisi").max(50, "Maksimal 50 karakter"),
  kind: z.enum(["income", "expense"]),
  icon: z.string().max(40).nullable(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).nullable(),
});
export type CategoryInput = z.input<typeof categorySchema>;
