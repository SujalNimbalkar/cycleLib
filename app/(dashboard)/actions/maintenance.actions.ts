"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/firebase/session";
import {
  addMaintenancePhoto,
  reportDamage,
  updateRepairDetails,
} from "@/lib/services/maintenance.service";
import {
  reportDamageSchema,
  updateRepairSchema,
  type ReportDamageInput,
  type UpdateRepairInput,
} from "@/lib/validations/maintenance.schema";

export async function reportDamageAction(input: ReportDamageInput) {
  const user = await requireUser();
  const parsed = reportDamageSchema.parse(input);

  try {
    const record = await reportDamage(user.schoolId, parsed, user.uid);
    revalidatePath("/maintenance");
    revalidatePath("/bicycles");
    revalidatePath("/dashboard");
    return { ok: true as const, record };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not report this damage.",
    };
  }
}

export async function updateRepairAction(input: UpdateRepairInput) {
  const user = await requireUser();
  const parsed = updateRepairSchema.parse(input);

  try {
    const record = await updateRepairDetails(user.schoolId, parsed);
    revalidatePath("/maintenance");
    revalidatePath(`/maintenance/${parsed.maintenanceId}`);
    revalidatePath("/bicycles");
    revalidatePath("/dashboard");
    return { ok: true as const, record };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not update this repair record.",
    };
  }
}

export async function uploadMaintenancePhotoAction(formData: FormData) {
  const user = await requireUser();

  const maintenanceId = formData.get("maintenanceId");
  const kind = formData.get("kind");
  const file = formData.get("file");

  if (
    typeof maintenanceId !== "string" ||
    (kind !== "before" && kind !== "after") ||
    !(file instanceof File)
  ) {
    return { ok: false as const, error: "Missing photo or maintenance record." };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await addMaintenancePhoto(user.schoolId, maintenanceId, kind, {
      buffer,
      contentType: file.type || "image/jpeg",
      originalName: file.name || "photo.jpg",
    });
    revalidatePath(`/maintenance/${maintenanceId}`);
    return { ok: true as const, url };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Could not upload the photo.",
    };
  }
}
