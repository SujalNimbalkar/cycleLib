"use server";

import { adminAuth } from "@/lib/firebase/admin";
import { createSchoolWithAdmin } from "@/lib/services/users.service";
import { signupSchema, type SignupInput } from "@/lib/validations/signup.schema";

export async function signupAction(input: SignupInput) {
  const parsed = signupSchema.parse(input);

  try {
    const admin = await createSchoolWithAdmin(parsed);
    const customToken = await adminAuth.createCustomToken(admin.uid);
    return { ok: true as const, customToken };
  } catch (error) {
    const message =
      error instanceof Error && "code" in error && (error as { code?: string }).code === "auth/email-already-exists"
        ? "An account with this email already exists."
        : error instanceof Error
          ? error.message
          : "Could not create your school's account.";
    return { ok: false as const, error: message };
  }
}
