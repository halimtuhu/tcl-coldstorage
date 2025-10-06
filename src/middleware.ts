import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/jwt";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value || req.headers.get("authorization")?.split(" ")[1];
  const url = req.nextUrl.pathname;

  // Allow login page without authentication
  if (url.startsWith("/login")) {
    return NextResponse.next();
  }

  // Redirect to login if no token
  if (!token && url.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Verify token and check role-based access
  if (token) {
    const decoded = verifyToken(token);

    if (!decoded) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Role-based access control
    if (url.startsWith("/dashboard/admin") && decoded.role !== "ADMIN") {
      return NextResponse.redirect(
        new URL(`/dashboard/${decoded.role.toLowerCase()}`, req.url)
      );
    }

    if (url.startsWith("/dashboard/manager") && !["ADMIN", "MANAGER"].includes(decoded.role)) {
      return NextResponse.redirect(
        new URL(`/dashboard/${decoded.role.toLowerCase()}`, req.url)
      );
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
