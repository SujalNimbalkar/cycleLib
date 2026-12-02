"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/firebase/session";
import {
  IssueError,
  ReturnError,
  issueBicycle,
  returnBicycle,
} from "@/lib/services/transactions.service";
import { issueBicycleSchema, returnBicycleSchema, type IssueBicycleInput, type ReturnBicycleInput } from "@/lib/validations/transaction.schema";

export async function issueBicycleAction(input: IssueBicycleInput) {
  const user = await requireUser();
  const parsed = issueBicycleSchema.parse(input);

  try {
    const transactionId = await issueBicycle(user.schoolId, parsed, user.uid);
    revalidatePath("/students");
    revalidatePath("/bicycles");
    revalidatePath("/transactions");
    revalidatePath("/dashboard");
    return { ok: true as const, transactionId };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof IssueError
          ? error.message
          : "Could not issue this bicycle. Please try again.",
    };
  }
}

export async function returnBicycleAction(input: ReturnBicycleInput) {
  const user = await requireUser();
  const parsed = returnBicycleSchema.parse(input);

  try {
    const { transactionId, rentalFee } = await returnBicycle(user.schoolId, parsed, user.uid);
    revalidatePath("/students");
    revalidatePath("/bicycles");
    revalidatePath("/transactions");
    revalidatePath("/maintenance");
    revalidatePath("/dashboard");
    return { ok: true as const, transactionId, rentalFee };
  } catch (error) {
    return {
      ok: false as const,
      error:
        error instanceof ReturnError
          ? error.message
          : "Could not return this bicycle. Please try again.",
    };
  }
}
