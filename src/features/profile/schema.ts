import { z } from "zod";

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .max(50, "Maksimal 50 karakter")
    .transform((v) => v || null),
  monthStartDay: z
    .number({ error: "Pilih tanggal awal bulan" })
    .int()
    .min(1, "Tanggal 1–28")
    .max(28, "Tanggal 1–28 (tanggal 29–31 tidak ada di setiap bulan)"),
});
export type ProfileInput = z.input<typeof profileSchema>;
