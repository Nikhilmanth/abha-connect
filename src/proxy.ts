import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Role-to-Dashboard route mapping
const ROLE_DASHBOARDS: Record<string, string> = {
  PATIENT: "/dashboard/patient",
  DOCTOR: "/dashboard/doctor",
  PHARMACIST: "/dashboard/pharmacy",
  LAB_TECHNICIAN: "/dashboard/lab",
  ADMIN: "/dashboard/admin",
};

/**
 * Route protection and role-based access gateway.
 * Modern Next.js proxy pattern replacing legacy middleware.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get("abha_session_token")?.value;

  // 1. Redirect authenticated users away from /login and /register
  if (sessionToken && (pathname === "/login" || pathname === "/register")) {
    try {
      // Decode JWT payload (base64 decode without verify in edge proxy for speed)
      const base64Url = sessionToken.split(".")[1];
      if (base64Url) {
        const payloadJson = Buffer.from(base64Url, "base64").toString("utf-8");
        const payload = JSON.parse(payloadJson);
        const destination = ROLE_DASHBOARDS[payload.role] || "/dashboard/patient";
        return NextResponse.redirect(new URL(destination, request.url));
      }
    } catch (e) {
      // If parsing fails, allow login
    }
  }

  // 2. Protect dashboard paths
  if (pathname.startsWith("/dashboard")) {
    if (!sessionToken) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const base64Url = sessionToken.split(".")[1];
      if (!base64Url) {
        return NextResponse.redirect(new URL("/login", request.url));
      }
      const payloadJson = Buffer.from(base64Url, "base64").toString("utf-8");
      const user = JSON.parse(payloadJson);

      // Check role route matches
      if (pathname.startsWith("/dashboard/patient") && user.role !== "PATIENT" && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL(ROLE_DASHBOARDS[user.role] || "/login", request.url));
      }
      if (pathname.startsWith("/dashboard/doctor") && user.role !== "DOCTOR" && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL(ROLE_DASHBOARDS[user.role] || "/login", request.url));
      }
      if (pathname.startsWith("/dashboard/pharmacy") && user.role !== "PHARMACIST" && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL(ROLE_DASHBOARDS[user.role] || "/login", request.url));
      }
      if (pathname.startsWith("/dashboard/lab") && user.role !== "LAB_TECHNICIAN" && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL(ROLE_DASHBOARDS[user.role] || "/login", request.url));
      }
      if (pathname.startsWith("/dashboard/admin") && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL(ROLE_DASHBOARDS[user.role] || "/login", request.url));
      }
    } catch (err) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

// Export default and config for Next.js proxy
export default proxy;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/register",
  ],
};
