import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie } from "@/lib/firebase/session";

/**
 * Invalid/stale session cookies (e.g. issued before a claims shape change,
 * or whose Firestore user doc no longer exists) must be cleared here, not
 * just redirected away from — otherwise proxy.ts's cookie-presence check
 * bounces the browser straight back from /login to /dashboard forever.
 */
export async function GET(request: NextRequest) {
  await clearSessionCookie();
  const next = request.nextUrl.searchParams.get("next");
  const loginUrl = new URL("/login", request.url);
  if (next) loginUrl.searchParams.set("next", next);
  return NextResponse.redirect(loginUrl);
}
