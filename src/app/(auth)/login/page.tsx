import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isDemoMode } from "@/lib/demo";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  const demo = isDemoMode();
  return <AuthForm mode="login" demo={demo} />;
}
