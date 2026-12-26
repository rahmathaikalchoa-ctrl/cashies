import type { Metadata } from "next";
import { AuthForm } from "@/features/auth/components/auth-form";
import { isDemoMode } from "@/lib/demo";
import { getAuthFeatures } from "@/lib/env";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  const { signup, google } = getAuthFeatures();
  return <AuthForm mode="login" demo={isDemoMode()} signup={signup} google={google && !isDemoMode()} />;
}
