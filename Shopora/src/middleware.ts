import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const PROTECTED_ACCOUNT_PATHS = [
  "/checkout",
  "/orders",
  "/wishlist",
  "/order-success",
];

export default auth((req) => {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;
  const isLoggedIn = Boolean(req.auth?.user);
  const role = req.auth?.user?.role;

  // Allow /admin/login and /admin/register publicly; redirect logged-in admins to /admin
  if (pathname === "/admin/login" || pathname === "/admin/register") {
    if (isLoggedIn && role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", nextUrl.origin));
    }
    return NextResponse.next();
  }

  // Protect all other admin routes
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      const adminLoginUrl = new URL("/admin/login", nextUrl.origin);
      adminLoginUrl.searchParams.set("callbackUrl", pathname + nextUrl.search);
      return NextResponse.redirect(adminLoginUrl);
    }
    if (role !== "ADMIN") {
      const adminLoginUrl = new URL("/admin/login", nextUrl.origin);
      adminLoginUrl.searchParams.set("error", "admin_required");
      adminLoginUrl.searchParams.set("callbackUrl", pathname + nextUrl.search);
      return NextResponse.redirect(adminLoginUrl);
    }
  }

  // Protect account/checkout/orders routes
  const isAccountPath = PROTECTED_ACCOUNT_PATHS.some((prefix) =>
    pathname.startsWith(prefix)
  );
  if (isAccountPath && !isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname + nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect logged-in users away from customer login/register pages unless switching to admin registration
  if ((pathname === "/login" || pathname === "/register") && isLoggedIn) {
    const wantsAdminRegister =
      pathname === "/register" && nextUrl.searchParams.get("role") === "admin";
    if (!wantsAdminRegister) {
      const target = role === "ADMIN" ? "/admin" : "/";
      return NextResponse.redirect(new URL(target, nextUrl.origin));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/wishlist/:path*",
    "/order-success/:path*",
    "/login",
    "/register",
  ],
};
