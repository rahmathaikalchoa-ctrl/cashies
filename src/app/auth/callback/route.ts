import { NextResponse, type NextRequest } from "next/server";
import { safeReturnTo } from "@/lib/safe-return";
import { createClient } from "@/lib/supabase/server";

/** Callback OAuth Google & link konfirmasi email (PKCE). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  // Hanya izinkan redirect relatif (cegah open redirect)
  const next = safeReturnTo(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
