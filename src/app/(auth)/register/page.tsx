import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isDemoMode } from "@/lib/demo";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  const demo = isDemoMode();
  return <AuthForm mode="register" demo={demo} />;
}
