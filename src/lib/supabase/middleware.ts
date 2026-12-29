import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv, isSupabaseConfigured } from "./config";
import {
  isLocalAdminConfigured,
  LOCAL_ADMIN_COOKIE_NAME,
  verifyLocalAdminSessionToken,
} from "@/lib/local-admin-auth";

export async function updateSession(request: NextRequest) {
  const response = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    if (request.nextUrl.pathname.startsWith("/admin")) {
      if (isLocalAdminConfigured()) {
        const localToken = request.cookies.get(LOCAL_ADMIN_COOKIE_NAME)?.value;
        const verified = await verifyLocalAdminSessionToken(localToken);
        if (verified.valid) {
          return response;
        }
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
      if (!isLocalAdminConfigured()) {
        loginUrl.searchParams.set("reason", "admin_setup_required");
      }
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  const pathname = request.nextUrl.pathname;
  const isProtectedRoute =
    pathname.startsWith("/admin") || pathname.startsWith("/account");
  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  // Skip cross-region Supabase Auth verification for anonymous visitors on public routes.
  if (!isProtectedRoute && !hasAuthCookie) {
    return response;
  }

  const { url, anonKey } = getSupabaseEnv();
  let currentResponse = response;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        currentResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          currentResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/admin")) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("customers")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return NextResponse.redirect(new URL("/account?error=forbidden", request.url));
    }
  }

  if (pathname.startsWith("/account") && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return currentResponse;
}
