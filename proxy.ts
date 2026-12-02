import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/firebase/session-cookie-name";

/**
 * Fast, Edge-runtime presence check only — firebase-admin can't run here.
 * The real trust boundary is lib/firebase/session.ts#getCurrentUser(), which
 * verifies the cookie cryptographically and is called from every protected
 * layout and Server Action. This proxy just avoids a slow round trip to
 * render a protected page before bouncing an unauthenticated visitor.
 */
const PUBLIC_PATHS = new Set(["/", "/login", "/signup"]);

export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE_NAME);
  const { pathname } = request.nextUrl;

  if (!hasSession && !PUBLIC_PATHS.has(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (hasSession && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|icons|manifest.webmanifest).*)",
  ],
};
