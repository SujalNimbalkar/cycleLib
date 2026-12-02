import "server-only";
import type { Transaction } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";

function countersCollection(schoolId: string) {
  return adminDb.collection("schools").doc(schoolId).collection("counters");
}

/**
 * Atomically reserves the next integer in a named sequence. Must be called
 * with a transaction that also performs the write using the returned value,
 * so the increment and the dependent document create happen as one atomic
 * operation (Firestore retries the whole transaction on contention).
 */
export async function getNextSequenceInTransaction(
  tx: Transaction,
  schoolId: string,
  counterName: string
): Promise<number> {
  const ref = countersCollection(schoolId).doc(counterName);
  const snap = await tx.get(ref);
  const current = snap.exists ? ((snap.data()?.value as number) ?? 0) : 0;
  const next = current + 1;
  tx.set(ref, { value: next }, { merge: true });
  return next;
}
