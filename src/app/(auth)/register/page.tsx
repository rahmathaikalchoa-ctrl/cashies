import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isDemoMode } from "@/lib/demo";
import { getAuthFeatures } from "@/lib/env";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  const { signup, google } = getAuthFeatures();
  // Pendaftaran umum ditutup: akun dibuat lewat `npm run user:create`.
  if (!signup) redirect("/login?error=signup");
  return <AuthForm mode="register" demo={isDemoMode()} signup google={google && !isDemoMode()} />;
}
