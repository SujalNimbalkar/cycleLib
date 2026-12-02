import "server-only";
import { FieldValue, type DocumentSnapshot } from "firebase-admin/firestore";
import { adminDb, adminStorage } from "@/lib/firebase/admin";
import { setBicycleStatus } from "@/lib/services/bicycles.service";
import type { MaintenanceRecord, MaintenanceStatus } from "@/lib/types/maintenance.types";
import type {
  MaintenanceFilterInput,
  ReportDamageInput,
  UpdateRepairInput,
} from "@/lib/validations/maintenance.schema";

function maintenanceCollection(schoolId: string) {
  return adminDb.collection("schools").doc(schoolId).collection("maintenance");
}

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  const maybeDate = value as { toDate?: () => Date };
  return maybeDate.toDate ? maybeDate.toDate().toISOString() : null;
}

function toMaintenance(doc: DocumentSnapshot): MaintenanceRecord {
  const data = doc.data()!;
  return {
    maintenanceId: doc.id,
    bicycleId: data.bicycleId,
    category: data.category,
    description: data.description,
    reportedDate: toIso(data.reportedDate) ?? new Date().toISOString(),
    reportedBy: data.reportedBy,
    repairDate: toIso(data.repairDate),
    repairCost: data.repairCost ?? null,
    serviceProvider: data.serviceProvider ?? null,
    status: data.status,
    photographs: data.photographs ?? { before: [], after: [] },
    notes: data.notes ?? null,
  };
}

/** Manual "report damage" entry point, used from the Maintenance module directly. */
export async function reportDamage(
  schoolId: string,
  input: ReportDamageInput,
  actorUid: string
): Promise<MaintenanceRecord> {
  const ref = maintenanceCollection(schoolId).doc();
  await ref.set({
    bicycleId: input.bicycleId,
    category: input.category,
    description: input.description,
    reportedDate: FieldValue.serverTimestamp(),
    reportedBy: actorUid,
    repairDate: null,
    repairCost: null,
    serviceProvider: null,
    status: "Pending" as MaintenanceStatus,
    photographs: { before: [], after: [] },
    notes: input.notes || null,
  });

  await setBicycleStatus(schoolId, input.bicycleId, "Maintenance");

  const doc = await ref.get();
  return toMaintenance(doc);
}

/**
 * Side-effect entry point called right after a damaged-return commits (see
 * transactions.service#returnBicycle). The bicycle's status was already flipped
 * to "Maintenance" as part of that atomic transaction, so this only creates the
 * linked record — it intentionally does not touch bicycle status again.
 */
export async function reportDamageFromReturn(
  schoolId: string,
  params: {
    bicycleId: string;
    description: string;
    reportedBy: string;
  }
): Promise<MaintenanceRecord> {
  const ref = maintenanceCollection(schoolId).doc();
  await ref.set({
    bicycleId: params.bicycleId,
    category: "Other",
    description: params.description,
    reportedDate: FieldValue.serverTimestamp(),
    reportedBy: params.reportedBy,
    repairDate: null,
    repairCost: null,
    serviceProvider: null,
    status: "Pending" as MaintenanceStatus,
    photographs: { before: [], after: [] },
    notes: "Reported automatically from the bicycle return workflow.",
  });

  const doc = await ref.get();
  return toMaintenance(doc);
}

export async function updateRepairDetails(
  schoolId: string,
  input: UpdateRepairInput
): Promise<MaintenanceRecord> {
  const ref = maintenanceCollection(schoolId).doc(input.maintenanceId);
  const current = await ref.get();
  if (!current.exists) throw new Error("Maintenance record not found.");

  const wasCompleted = current.data()?.status === "Completed";

  await ref.update({
    repairDate: input.repairDate || current.data()?.repairDate || null,
    repairCost: input.repairCost ?? current.data()?.repairCost ?? null,
    serviceProvider: input.serviceProvider || current.data()?.serviceProvider || null,
    status: input.status,
    notes: input.notes || current.data()?.notes || null,
  });

  // Only completing a repair (not just editing details) returns the bicycle to service.
  if (input.status === "Completed" && !wasCompleted) {
    await setBicycleStatus(schoolId, current.data()!.bicycleId as string, "Available");
  } else if (input.status !== "Completed" && wasCompleted) {
    await setBicycleStatus(schoolId, current.data()!.bicycleId as string, "Maintenance");
  }

  const doc = await ref.get();
  return toMaintenance(doc);
}

export async function addMaintenancePhoto(
  schoolId: string,
  maintenanceId: string,
  kind: "before" | "after",
  file: { buffer: Buffer; contentType: string; originalName: string }
): Promise<string> {
  const bucket = adminStorage.bucket();
  const path = `maintenance/${schoolId}/${maintenanceId}/${kind}-${Date.now()}-${file.originalName}`;
  const storageFile = bucket.file(path);

  await storageFile.save(file.buffer, { contentType: file.contentType });
  await storageFile.makePublic();

  const url = storageFile.publicUrl();

  const ref = maintenanceCollection(schoolId).doc(maintenanceId);
  const current = await ref.get();
  const photographs = current.data()?.photographs ?? { before: [], after: [] };
  photographs[kind] = [...(photographs[kind] ?? []), url];
  await ref.update({ photographs });

  return url;
}

export async function getMaintenanceById(
  schoolId: string,
  maintenanceId: string
): Promise<MaintenanceRecord | null> {
  const doc = await maintenanceCollection(schoolId).doc(maintenanceId).get();
  return doc.exists ? toMaintenance(doc) : null;
}

export async function listMaintenance(
  schoolId: string,
  filters: MaintenanceFilterInput = {}
): Promise<MaintenanceRecord[]> {
  let query: FirebaseFirestore.Query = maintenanceCollection(schoolId);

  if (filters.status) query = query.where("status", "==", filters.status);
  if (filters.bicycleId) query = query.where("bicycleId", "==", filters.bicycleId);

  const snap = await query.get();
  let records = snap.docs.map(toMaintenance);
  records.sort((a, b) => b.reportedDate.localeCompare(a.reportedDate));

  if (filters.category) {
    records = records.filter((r) => r.category === filters.category);
  }

  if (filters.search) {
    const term = filters.search.trim().toLowerCase();
    records = records.filter(
      (r) =>
        r.bicycleId.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term)
    );
  }

  return records;
}

export async function getMaintenanceDashboardStats(schoolId: string) {
  const snap = await maintenanceCollection(schoolId).get();
  const records = snap.docs.map(toMaintenance);

  const pending = records.filter((r) => r.status !== "Completed");
  const completed = records.filter((r) => r.status === "Completed");
  const totalExpenditure = completed.reduce((sum, r) => sum + (r.repairCost ?? 0), 0);

  const expensesByMonth = new Map<string, number>();
  for (const r of completed) {
    if (!r.repairDate) continue;
    const key = r.repairDate.slice(0, 7); // YYYY-MM
    expensesByMonth.set(key, (expensesByMonth.get(key) ?? 0) + (r.repairCost ?? 0));
  }

  return {
    pendingCount: pending.length,
    completedCount: completed.length,
    totalExpenditure,
    expensesByMonth: Array.from(expensesByMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount })),
  };
}
