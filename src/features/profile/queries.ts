import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE, DEMO_USER_ID, isDemoMode } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

/** Profil user yang login; redirect ke /login bila sesi tidak ada. */
export async function getProfile() {
  if (isDemoMode()) {
    if ((await cookies()).get(DEMO_COOKIE)?.value !== "1") redirect("/login");
    return { id: DEMO_USER_ID, displayName: "Demo", monthStartDay: 1 };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data } = await supabase
    .from("profiles")
    .select("id, display_name, month_start_day")
    .eq("id", userId)
    .single();

  return {
    id: userId,
    displayName: data?.display_name ?? null,
    monthStartDay: data?.month_start_day ?? 1,
  };
}
