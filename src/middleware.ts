export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/admin/:path*",
    "/manager/:path*",
    "/viewer/:path*",
    "/dashboard/:path*",
  ],
};
