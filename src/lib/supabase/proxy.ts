import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE, isDemoMode } from "@/lib/demo";
import { getSupabaseEnv } from "@/lib/env";

const PUBLIC_PATHS = ["/login", "/register", "/auth", "/lupa-password"];

function isPublic(pathname: string) {
  return pathname === "/" || PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Refresh sesi Supabase (lewati di mode demo) lalu cek status login. */
async function resolveSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (isDemoMode()) {
    return { response, isLoggedIn: request.cookies.get(DEMO_COOKIE)?.value === "1" };
  }

  const { url, key } = getSupabaseEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [h, v] of Object.entries(headers ?? {})) response.headers.set(h, v);
      },
    },
  });

  // Jangan taruh kode apa pun di antara createServerClient dan getClaims().
  const { data } = await supabase.auth.getClaims();
  return { response, isLoggedIn: Boolean(data?.claims?.sub) };
}

/** Dipanggil dari src/proxy.ts di setiap request: arahkan user sesuai status login. */
export async function updateSession(request: NextRequest) {
  const { response, isLoggedIn } = await resolveSession(request);
  const { pathname } = request.nextUrl;

  const redirectTo = (path: string) => {
    const target = request.nextUrl.clone();
    target.pathname = path;
    target.search = "";
    const redirect = NextResponse.redirect(target);
    // Bawa cookie sesi yang baru di-refresh
    for (const c of response.cookies.getAll()) redirect.cookies.set(c);
    return redirect;
  };

  if (!isLoggedIn && !isPublic(pathname)) return redirectTo("/login");
  if (!isLoggedIn && pathname === "/") return redirectTo("/login");
  if (isLoggedIn && (pathname === "/" || pathname === "/login" || pathname === "/register")) {
    return redirectTo("/dashboard");
  }
  return response;
}
