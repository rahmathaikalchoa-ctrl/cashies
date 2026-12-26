import { z } from "zod";
import { isValidUsername } from "@/lib/username";

/** Login: kolom "email" boleh berisi email atau username. */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email / username wajib diisi")
    .refine((v) => (v.includes("@") ? z.email().safeParse(v).success : isValidUsername(v)), {
      message: "Email atau username tidak valid",
    }),
  password: z.string().min(1, "Password wajib diisi"),
});

export const registerSchema = z.object({
  displayName: z.string().trim().min(1, "Nama wajib diisi").max(50),
  email: z.email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});
