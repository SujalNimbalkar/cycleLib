import "server-only";
import { FieldValue, type DocumentSnapshot } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { getNextSequenceInTransaction } from "@/lib/services/counters.service";
import { bicycleQrIdentifier } from "@/lib/utils/qr-id";
import type { Bicycle, BicycleStatus } from "@/lib/types/bicycle.types";
import type { BicycleFilterInput, BicycleFormInput } from "@/lib/validations/bicycle.schema";

function schoolDoc(schoolId: string) {
  return adminDb.collection("schools").doc(schoolId);
}

function bicyclesCollection(schoolId: string) {
  return schoolDoc(schoolId).collection("bicycles");
}

function toIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") return value;
  const maybeDate = value as { toDate?: () => Date };
  return maybeDate.toDate ? maybeDate.toDate().toISOString() : new Date(value as never).toISOString();
}

function toBicycle(doc: DocumentSnapshot): Bicycle {
  const data = doc.data()!;
  return {
    bicycleId: doc.id,
    brand: data.brand,
    model: data.model,
    type: data.type,
    condition: data.condition,
    location: data.location,
    acquisitionType: data.acquisitionType,
    donorName: data.donorName ?? null,
    status: data.status,
    qrIdentifier: data.qrIdentifier,
    activeTransactionId: data.activeTransactionId ?? null,
    createdAt: toIso(data.createdAt),
  };
}

export async function createBicycle(schoolId: string, input: BicycleFormInput): Promise<Bicycle> {
  const newId = await adminDb.runTransaction(async (tx) => {
    const seq = await getNextSequenceInTransaction(tx, schoolId, "bicycleCounter");
    const id = `CB-${String(seq).padStart(3, "0")}`;
    tx.set(bicyclesCollection(schoolId).doc(id), {
      brand: input.brand,
      model: input.model,
      type: input.type,
      condition: input.condition,
      location: input.location,
      acquisitionType: input.acquisitionType,
      donorName: input.donorName || null,
      status: "Available" as BicycleStatus,
      qrIdentifier: bicycleQrIdentifier(id),
      activeTransactionId: null,
      createdAt: FieldValue.serverTimestamp(),
    });
    return id;
  });

  const doc = await bicyclesCollection(schoolId).doc(newId).get();
  return toBicycle(doc);
}

export async function updateBicycle(
  schoolId: string,
  bicycleId: string,
  input: BicycleFormInput
): Promise<Bicycle> {
  const ref = bicyclesCollection(schoolId).doc(bicycleId);
  await ref.update({
    brand: input.brand,
    model: input.model,
    type: input.type,
    condition: input.condition,
    location: input.location,
    acquisitionType: input.acquisitionType,
    donorName: input.donorName || null,
  });
  const doc = await ref.get();
  return toBicycle(doc);
}

export async function setBicycleStatus(schoolId: string, bicycleId: string, status: BicycleStatus) {
  await bicyclesCollection(schoolId).doc(bicycleId).update({ status });
}

export async function getBicycleById(schoolId: string, bicycleId: string): Promise<Bicycle | null> {
  const doc = await bicyclesCollection(schoolId).doc(bicycleId).get();
  return doc.exists ? toBicycle(doc) : null;
}

export async function getBicycleByQr(schoolId: string, qrIdentifier: string): Promise<Bicycle | null> {
  // Bicycle QR identifiers equal their bicycleId, so this is a direct lookup.
  const direct = await getBicycleById(schoolId, qrIdentifier);
  if (direct) return direct;

  const snap = await bicyclesCollection(schoolId)
    .where("qrIdentifier", "==", qrIdentifier)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return toBicycle(snap.docs[0]);
}

export async function listBicycles(
  schoolId: string,
  filters: BicycleFilterInput = {}
): Promise<Bicycle[]> {
  let query: FirebaseFirestore.Query = bicyclesCollection(schoolId);

  if (filters.status) query = query.where("status", "==", filters.status);
  if (filters.location) query = query.where("location", "==", filters.location);

  const snap = await query.get();
  let bicycles = snap.docs.map(toBicycle);
  bicycles.sort((a, b) => a.bicycleId.localeCompare(b.bicycleId));

  if (filters.condition) {
    bicycles = bicycles.filter((b) => b.condition === filters.condition);
  }

  if (filters.search) {
    const term = filters.search.trim().toLowerCase();
    bicycles = bicycles.filter(
      (b) =>
        b.bicycleId.toLowerCase().includes(term) ||
        b.brand.toLowerCase().includes(term) ||
        b.model.toLowerCase().includes(term)
    );
  }

  return bicycles;
}

export async function getBicycleHistory(schoolId: string, bicycleId: string) {
  const [transactions, maintenance] = await Promise.all([
    schoolDoc(schoolId).collection("transactions").where("bicycleId", "==", bicycleId).get(),
    schoolDoc(schoolId).collection("maintenance").where("bicycleId", "==", bicycleId).get(),
  ]);

  // Loosely-shaped aggregation output — see reports.service.ts#loadAll for why.
  /* eslint-disable @typescript-eslint/no-explicit-any */
  return {
    transactions: transactions.docs
      .map((d) => ({ transactionId: d.id, ...d.data() }) as Record<string, any>)
      .sort((a, b) => String(b.issueDate).localeCompare(String(a.issueDate))),
    maintenance: maintenance.docs
      .map((d) => ({ maintenanceId: d.id, ...d.data() }) as Record<string, any>)
      .sort((a, b) => String(b.reportedDate).localeCompare(String(a.reportedDate))),
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */
}

export async function listDistinctLocations(schoolId: string): Promise<string[]> {
  const snap = await bicyclesCollection(schoolId).get();
  return Array.from(new Set(snap.docs.map((d) => d.data().location as string))).sort();
}
