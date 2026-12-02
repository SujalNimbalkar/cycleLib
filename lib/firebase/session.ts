import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { SESSION_COOKIE_NAME } from "@/lib/firebase/session-cookie-name";
import type { AppUser } from "@/lib/types/user.types";

export { SESSION_COOKIE_NAME };
const SESSION_EXPIRES_IN_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

export async function createSessionCookie(idToken: string): Promise<string> {
  return adminAuth.createSessionCookie(idToken, {
    expiresIn: SESSION_EXPIRES_IN_MS,
  });
}

export async function setSessionCookie(sessionCookie: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_EXPIRES_IN_MS / 1000,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

/**
 * Verifies the session cookie against Firebase Admin and loads the matching
 * `users/{uid}` Firestore doc. This — not middleware's cookie-presence check —
 * is the real trust boundary: call it from every protected layout/Server Action.
 */
export async function getCurrentUser(): Promise<AppUser | null> {
  const store = await cookies();
  const sessionCookie = store.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionCookie) {
    return null;
  }

  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const schoolId = decoded.schoolId as string | undefined;
    if (!schoolId) {
      return null;
    }

    const userDoc = await adminDb
      .collection("schools")
      .doc(schoolId)
      .collection("users")
      .doc(decoded.uid)
      .get();

    if (!userDoc.exists) {
      return null;
    }

    const data = userDoc.data()!;
    return {
      uid: decoded.uid,
      email: data.email,
      name: data.name,
      role: data.role,
      schoolId,
    };
  } catch {
    return null;
  }
}

/** Use at the top of protected layouts/pages/Server Actions. Redirects if unauthenticated. */
export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) {
    // Not just /login: a present-but-invalid cookie must be cleared here,
    // or proxy.ts's cookie-presence check bounces us straight back.
    redirect("/api/auth/clear-session");
  }
  return user;
}

/** Use for actions that only an admin (not a regular teacher) may perform. */
export async function requireAdmin(): Promise<AppUser> {
  const user = await requireUser();
  if (user.role !== "admin") {
    throw new Error("This action requires administrator access.");
  }
  return user;
}
