import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyTokenEdge } from "@/lib/jwt-edge";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const url = req.nextUrl.pathname;

  console.log("[Middleware]", { url, hasToken: !!token });

  // Allow login page without authentication
  if (url.startsWith("/login")) {
    // If already logged in, redirect to dashboard
    if (token) {
      const decoded = await verifyTokenEdge(token);
      if (decoded) {
        console.log("[Middleware] Redirecting from login to dashboard:", decoded.role);
        return NextResponse.redirect(
          new URL(`/dashboard/${decoded.role.toLowerCase()}`, req.url)
        );
      }
    }
    return NextResponse.next();
  }

  // Redirect root path to login if not authenticated
  if (url === "/") {
    if (!token) {
      console.log("[Middleware] No token, redirecting to login");
      return NextResponse.redirect(new URL("/login", req.url));
    }
    // If authenticated, redirect to role-based dashboard
    const decoded = await verifyTokenEdge(token);
    if (decoded) {
      console.log("[Middleware] Root redirect to dashboard:", decoded.role);
      return NextResponse.redirect(
        new URL(`/dashboard/${decoded.role.toLowerCase()}`, req.url)
      );
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Redirect to login if no token on protected routes
  if (!token && url.startsWith("/dashboard")) {
    console.log("[Middleware] No token on dashboard route, redirecting to login");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Verify token and check role-based access
  if (token) {
    const decoded = await verifyTokenEdge(token);

    if (!decoded) {
      console.log("[Middleware] Invalid token, redirecting to login");
      return NextResponse.redirect(new URL("/login", req.url));
    }

    console.log("[Middleware] Valid token:", { role: decoded.role, url });

    // Role-based access control
    if (url.startsWith("/dashboard/admin") && decoded.role !== "ADMIN") {
      console.log("[Middleware] Not admin, redirecting");
      return NextResponse.redirect(
        new URL(`/dashboard/${decoded.role.toLowerCase()}`, req.url)
      );
    }

    if (url.startsWith("/dashboard/manager") && !["ADMIN", "MANAGER"].includes(decoded.role)) {
      console.log("[Middleware] Not manager, redirecting");
      return NextResponse.redirect(
        new URL(`/dashboard/${decoded.role.toLowerCase()}`, req.url)
      );
    }

    return NextResponse.next();
  }

  console.log("[Middleware] Passing through");
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/login"],
};
