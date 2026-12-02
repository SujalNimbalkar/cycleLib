"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/firebase/session";
import {
  createStudent,
  setStudentStatus,
  updateStudent,
} from "@/lib/services/students.service";
import { studentFormSchema, type StudentFormInput } from "@/lib/validations/student.schema";

export async function createStudentAction(input: StudentFormInput) {
  const user = await requireUser();
  const parsed = studentFormSchema.parse(input);

  try {
    const student = await createStudent(user.schoolId, parsed);
    revalidatePath("/students");
    return { ok: true as const, student };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not register the student.",
    };
  }
}

export async function updateStudentAction(studentId: string, input: StudentFormInput) {
  const user = await requireUser();
  const parsed = studentFormSchema.parse(input);

  try {
    const student = await updateStudent(user.schoolId, studentId, parsed);
    revalidatePath("/students");
    revalidatePath(`/students/${studentId}`);
    return { ok: true as const, student };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not update the student.",
    };
  }
}

export async function setStudentStatusAction(studentId: string, status: "Active" | "Inactive") {
  const user = await requireUser();

  try {
    await setStudentStatus(user.schoolId, studentId, status);
    revalidatePath("/students");
    revalidatePath(`/students/${studentId}`);
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not update the student's status.",
    };
  }
}
