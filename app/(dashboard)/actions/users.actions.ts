"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/firebase/session";
import { createTeacher } from "@/lib/services/users.service";
import { createTeacherSchema, type CreateTeacherInput } from "@/lib/validations/user.schema";

export async function createTeacherAction(input: CreateTeacherInput) {
  const admin = await requireAdmin();
  const parsed = createTeacherSchema.parse(input);

  try {
    const teacher = await createTeacher(admin.schoolId, parsed);
    revalidatePath("/settings/teachers");
    return { ok: true as const, teacher };
  } catch (error) {
    const message =
      error instanceof Error && "code" in error && (error as { code?: string }).code === "auth/email-already-exists"
        ? "A teacher with this email already exists."
        : error instanceof Error
          ? error.message
          : "Could not create the teacher account.";
    return { ok: false as const, error: message };
  }
}
