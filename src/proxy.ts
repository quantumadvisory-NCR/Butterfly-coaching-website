import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_OPTIONS, supabaseUrl } from "@/lib/env";

/**
 * Keeps the Supabase Auth session fresh on admin requests. Server Components
 * cannot write cookies, so expiring tokens are renewed here before the page
 * renders. This is NOT the authorisation check: every admin page and action
 * calls requireUser()/assertUser() on the server.
 *
 * In local development mode (no Supabase) this does nothing.
 */
export async function proxy(request: NextRequest) {
  const url = supabaseUrl();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookieOptions: AUTH_COOKIE_OPTIONS,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookies) => {
        for (const { name, value } of cookies) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookies) response.cookies.set(name, value, options);
      },
    },
  });
  // Only renews the session cookie when the access token is within its last 90 seconds; otherwise no
  // network call. The result is deliberately not used or trusted: getUser() in getSessionUser()
  // (src/lib/auth) checks the token with Supabase on every page and action. getUser() here as well
  // cost a second Supabase Auth request on every admin click.
  await supabase.auth.getSession();
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/preview/:path*", "/api/admin/:path*"],
};
