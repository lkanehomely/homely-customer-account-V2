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

  // Build a redirect that carries the refreshed session cookies. getUser() may
  // have rotated the sb-* tokens onto `response` via setAll; a bare
  // NextResponse.redirect would drop them and cause redirect loops / premature
  // sign-out. Copy them across.
  const redirectTo = (to) => {
    const url = request.nextUrl.clone();
    url.pathname = to;
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  const role = user?.app_metadata?.role;

  // Gate the customer area: signed-out users go to /login; partners are bounced
  // to their own portal so the two experiences never overlap.
  if (pathname.startsWith("/account")) {
    if (!user) return redirectTo("/login");
    if (role === "partner") return redirectTo("/partner");
  }

  // Gate the partner portal: partners (their own portfolio) and staff (who may
  // preview any partner's portal from the back-office). Everyone else is sent
  // to the area that fits their role.
  if (pathname.startsWith("/partner")) {
    if (!user) return redirectTo("/login");
    if (role !== "partner" && role !== "staff") return redirectTo("/account");
  }

  // Gate the back-office: staff role only.
  if (pathname.startsWith("/admin")) {
    if (!user || role !== "staff") {
      return redirectTo(user ? (role === "partner" ? "/partner" : "/account") : "/login");
    }
  }

  return response;
}
