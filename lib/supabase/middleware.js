// Session refresh + route protection, called from the root middleware.
// While SUPABASE_ENABLED is false this is a pure pass-through, so the prototype
// keeps working until the backend is switched on.
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { SUPABASE_ENABLED, SUPABASE_URL, SUPABASE_ANON_KEY } from "./env";

export async function updateSession(request) {
  let response = NextResponse.next({ request });

  if (!SUPABASE_ENABLED) return response; // prototype mode — do nothing

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // IMPORTANT: getUser() refreshes the auth token; do not run code between
  // createServerClient and this call.
  const { data: { user } } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;

  // Gate the customer area: signed-out users go to /login.
  if (!user && pathname.startsWith("/account")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Gate the back-office: staff role only.
  if (pathname.startsWith("/admin")) {
    const role = user?.app_metadata?.role;
    if (!user || role !== "staff") {
      const url = request.nextUrl.clone();
      url.pathname = user ? "/account" : "/login";
      return NextResponse.redirect(url);
    }
  }

  return response;
}
