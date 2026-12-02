"use server";

import { requireUser } from "@/lib/firebase/session";
import { getStudentById, getStudentByQr } from "@/lib/services/students.service";
import { getBicycleByQr } from "@/lib/services/bicycles.service";
import { getActiveTransactionByBicycle } from "@/lib/services/transactions.service";

export async function lookupStudentByQrAction(qrIdentifier: string) {
  const user = await requireUser();
  // Manual entry may be the printed Student ID (e.g. STU-0001) rather than the
  // opaque QR identifier a scan decodes, so fall back to a direct ID lookup.
  const student =
    (await getStudentByQr(user.schoolId, qrIdentifier)) ??
    (await getStudentById(user.schoolId, qrIdentifier));
  if (!student) {
    return { ok: false as const, error: "No student found for that QR code or ID." };
  }
  return { ok: true as const, student };
}

export async function lookupBicycleByQrAction(qrIdentifier: string) {
  const user = await requireUser();
  const bicycle = await getBicycleByQr(user.schoolId, qrIdentifier);
  if (!bicycle) {
    return { ok: false as const, error: "No bicycle found for that QR code or ID." };
  }
  return { ok: true as const, bicycle };
}

/** Used by the Return workflow: bicycle details plus whoever currently has it on loan. */
export async function lookupActiveLoanByBicycleQrAction(qrIdentifier: string) {
  const user = await requireUser();
  const bicycle = await getBicycleByQr(user.schoolId, qrIdentifier);
  if (!bicycle) {
    return { ok: false as const, error: "No bicycle found for that QR code or ID." };
  }
  if (!bicycle.activeTransactionId) {
    return { ok: false as const, error: `${bicycle.bicycleId} doesn't have an active loan to return.` };
  }

  const transaction = await getActiveTransactionByBicycle(user.schoolId, bicycle.bicycleId);
  const student = transaction ? await getStudentById(user.schoolId, transaction.studentId) : null;

  if (!transaction || !student) {
    return { ok: false as const, error: "Could not find the active loan for this bicycle." };
  }

  return { ok: true as const, bicycle, transaction, student };
}
