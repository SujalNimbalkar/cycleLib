"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/firebase/session";
import {
  createBicycle,
  setBicycleStatus,
  updateBicycle,
} from "@/lib/services/bicycles.service";
import { bicycleFormSchema, type BicycleFormInput } from "@/lib/validations/bicycle.schema";
import type { BicycleStatus } from "@/lib/types/bicycle.types";

export async function createBicycleAction(input: BicycleFormInput) {
  const user = await requireUser();
  const parsed = bicycleFormSchema.parse(input);

  try {
    const bicycle = await createBicycle(user.schoolId, parsed);
    revalidatePath("/bicycles");
    return { ok: true as const, bicycle };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not register the bicycle.",
    };
  }
}

export async function updateBicycleAction(bicycleId: string, input: BicycleFormInput) {
  const user = await requireUser();
  const parsed = bicycleFormSchema.parse(input);

  try {
    const bicycle = await updateBicycle(user.schoolId, bicycleId, parsed);
    revalidatePath("/bicycles");
    revalidatePath(`/bicycles/${bicycleId}`);
    return { ok: true as const, bicycle };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not update the bicycle.",
    };
  }
}

export async function setBicycleStatusAction(bicycleId: string, status: BicycleStatus) {
  const user = await requireUser();

  try {
    await setBicycleStatus(user.schoolId, bicycleId, status);
    revalidatePath("/bicycles");
    revalidatePath(`/bicycles/${bicycleId}`);
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not update the bicycle's status.",
    };
  }
}
