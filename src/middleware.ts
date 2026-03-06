import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const publicRoutes = ["/", "/login", "/auth/callback"];

function isPublicRoute(pathname: string) {
  if (publicRoutes.includes(pathname)) return true;
  if (pathname.startsWith("/api/webhooks/")) return true;
  return false;
}

function redirectWithCookies(
  url: URL,
  supabaseResponse: NextResponse
): NextResponse {
  const response = NextResponse.redirect(url);
  // Forward any session cookies set by Supabase during token refresh
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie.name, cookie.value);
  });
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Refresh session for all routes
  const { supabaseResponse, user, supabase } = await updateSession(request);

  // Public routes — no auth required
  if (isPublicRoute(pathname)) {
    if (pathname === "/login" && user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      const dest = profile?.role === "admin" ? "/admin" : "/dashboard/clients";
      return redirectWithCookies(
        new URL(dest, request.url),
        supabaseResponse
      );
    }
    return supabaseResponse;
  }

  // Protected routes — must be authenticated
  if (!user) {
    return redirectWithCookies(
      new URL("/login", request.url),
      supabaseResponse
    );
  }

  // Fetch user role for routing decisions
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role;

  // /dashboard bare path → redirect based on role
  if (pathname === "/dashboard") {
    const dest = role === "admin" ? "/admin" : "/dashboard/clients";
    return redirectWithCookies(
      new URL(dest, request.url),
      supabaseResponse
    );
  }

  // Sales reps cannot access admin routes
  if (pathname.startsWith("/admin") && role !== "admin") {
    return redirectWithCookies(
      new URL("/dashboard/clients", request.url),
      supabaseResponse
    );
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
