import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { createSessionCookie, setSessionCookie } from "@/lib/firebase/session";

export async function POST(request: Request) {
  const { idToken } = await request.json();

  if (!idToken || typeof idToken !== "string") {
    return NextResponse.json({ error: "Missing ID token." }, { status: 400 });
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const schoolId = decoded.schoolId as string | undefined;

    if (!schoolId) {
      return NextResponse.json(
        { error: "This account isn't registered as a Cycle Bank teacher." },
        { status: 403 }
      );
    }

    const userDoc = await adminDb
      .collection("schools")
      .doc(schoolId)
      .collection("users")
      .doc(decoded.uid)
      .get();

    if (!userDoc.exists) {
      return NextResponse.json(
        { error: "This account isn't registered as a Cycle Bank teacher." },
        { status: 403 }
      );
    }

    const sessionCookie = await createSessionCookie(idToken);
    await setSessionCookie(sessionCookie);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not verify your sign-in. Please try again." }, { status: 401 });
  }
}
