// Root middleware — Next.js runs this on matching requests.
// It refreshes the Supabase session and enforces server-side route protection
// for /account (any signed-in user) and /admin (staff role). While Supabase is
// not yet configured it is a no-op (see lib/supabase/middleware.js), so the
// prototype's client-side gate stays in effect and nothing changes.
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request) {
  return updateSession(request);
}

export const config = {
  // Run on app routes, skip static assets and image optimisation.
  matcher: ["/account/:path*", "/admin/:path*", "/partner/:path*", "/login"],
};
