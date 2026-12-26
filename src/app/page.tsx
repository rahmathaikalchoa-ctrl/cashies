import { redirect } from "next/navigation";

// proxy.ts sudah mengarahkan "/" ke /dashboard atau /login; ini hanya cadangan.
export default function Home() {
  redirect("/dashboard");
}
