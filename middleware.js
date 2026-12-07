import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

export const runtime = "nodejs";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

const protectedRoutes = [
  { path: "/admin", role: "admin" },
  { path: "/dashboard", role: "alumni" },
];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  const matchedRoute = protectedRoutes.find((route) => pathname.startsWith(route.path));

  if (!matchedRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get("session")?.value;

  if (!token) {
    const loginUrl = new URL("/?login=1", request.url);
    return NextResponse.redirect(loginUrl);
  }

  let payload;
  try {
    const result = await jwtVerify(token, JWT_SECRET);
    payload = result.payload;
  } catch {
    const loginUrl = new URL("/?login=1", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (payload.role !== matchedRoute.role) {
    const loginUrl = new URL("/?login=1", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
};