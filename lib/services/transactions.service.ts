import "server-only";
import { differenceInCalendarDays } from "date-fns";
import { FieldValue, Timestamp, type DocumentSnapshot } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { reportDamageFromReturn } from "@/lib/services/maintenance.service";
import { RENTAL_FEE_PER_DAY } from "@/lib/constants/fees";
import type { Transaction, TransactionWithDetails } from "@/lib/types/transaction.types";
import type {
  IssueBicycleInput,
  ReturnBicycleInput,
  TransactionFilterInput,
} from "@/lib/validations/transaction.schema";

export class IssueError extends Error {}
export class ReturnError extends Error {}

function schoolDoc(schoolId: string) {
  return adminDb.collection("schools").doc(schoolId);
}
function transactionsCollection(schoolId: string) {
  return schoolDoc(schoolId).collection("transactions");
}
function studentsCollection(schoolId: string) {
  return schoolDoc(schoolId).collection("students");
}
function bicyclesCollection(schoolId: string) {
  return schoolDoc(schoolId).collection("bicycles");
}

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  const maybeDate = value as { toDate?: () => Date };
  return maybeDate.toDate ? maybeDate.toDate().toISOString() : null;
}

function toTransaction(doc: DocumentSnapshot): Transaction {
  const data = doc.data()!;
  return {
    transactionId: doc.id,
    studentId: data.studentId,
    bicycleId: data.bicycleId,
    issueDate: toIso(data.issueDate) ?? new Date().toISOString(),
    expectedReturnDate: data.expectedReturnDate,
    actualReturnDate: toIso(data.actualReturnDate),
    issuedBy: data.issuedBy,
    returnedBy: data.returnedBy ?? null,
    issueCondition: data.issueCondition,
    returnCondition: data.returnCondition ?? null,
    status: data.status,
    rentalFee: data.rentalFee ?? 0,
    notes: data.notes ?? null,
  };
}

/** Days between issue date and `asOf` (today, or the actual return date), floored at 0. */
export function calculateRentalFee(issueDate: Date, asOf: Date = new Date()): number {
  const daysBorrowed = Math.max(0, differenceInCalendarDays(asOf, issueDate));
  return daysBorrowed * RENTAL_FEE_PER_DAY;
}

/**
 * Atomically issues a bicycle to a student. The authoritative double-issue /
 * double-borrow guard is the `activeTransactionId` read-then-check *inside*
 * this transaction — a pre-check done earlier in the UI is only there for
 * fast feedback and can be stale by the time this commits, which is exactly
 * what this re-check catches.
 */
export async function issueBicycle(
  schoolId: string,
  input: IssueBicycleInput,
  actorUid: string
): Promise<string> {
  const studentRef = studentsCollection(schoolId).doc(input.studentId);
  const bicycleRef = bicyclesCollection(schoolId).doc(input.bicycleId);

  return adminDb.runTransaction(async (tx) => {
    const [studentSnap, bicycleSnap] = await Promise.all([tx.get(studentRef), tx.get(bicycleRef)]);

    if (!studentSnap.exists) throw new IssueError("Student not found.");
    if (!bicycleSnap.exists) throw new IssueError("Bicycle not found.");

    const student = studentSnap.data()!;
    const bicycle = bicycleSnap.data()!;

    if (student.status !== "Active") {
      throw new IssueError("This student is inactive and cannot borrow a bicycle.");
    }
    if (student.activeTransactionId) {
      throw new IssueError("This student already has a bicycle on loan.");
    }
    if (bicycle.status === "Maintenance") {
      throw new IssueError("This bicycle is under maintenance and cannot be issued.");
    }
    if (bicycle.status === "Inactive") {
      throw new IssueError("This bicycle is inactive and cannot be issued.");
    }
    if (bicycle.status !== "Available" || bicycle.activeTransactionId) {
      throw new IssueError("This bicycle is already borrowed.");
    }

    const txRef = transactionsCollection(schoolId).doc();
    tx.set(txRef, {
      studentId: input.studentId,
      bicycleId: input.bicycleId,
      issueDate: FieldValue.serverTimestamp(),
      expectedReturnDate: input.expectedReturnDate,
      actualReturnDate: null,
      issuedBy: actorUid,
      returnedBy: null,
      issueCondition: input.issueCondition,
      returnCondition: null,
      status: "active",
      rentalFee: 0,
      notes: input.notes || null,
    });

    tx.update(bicycleRef, { status: "Borrowed", activeTransactionId: txRef.id });
    tx.update(studentRef, { activeTransactionId: txRef.id });

    return txRef.id;
  });
}

/**
 * Atomically completes the active loan for a bicycle. If the teacher flags
 * damage, the bicycle is flipped to "Maintenance" inside the same atomic
 * write; the linked maintenance record is created as a normal write right
 * after the transaction commits (an additive side effect, not a
 * consistency-critical state flip — see reportDamageFromReturn).
 */
export async function returnBicycle(
  schoolId: string,
  input: ReturnBicycleInput,
  actorUid: string
): Promise<{ transactionId: string; rentalFee: number }> {
  const bicycleRef = bicyclesCollection(schoolId).doc(input.bicycleId);

  const result = await adminDb.runTransaction(async (tx) => {
    const bicycleSnap = await tx.get(bicycleRef);
    if (!bicycleSnap.exists) throw new ReturnError("Bicycle not found.");

    const bicycle = bicycleSnap.data()!;
    if (!bicycle.activeTransactionId) {
      throw new ReturnError("This bicycle doesn't have an active loan to return.");
    }

    const txRef = transactionsCollection(schoolId).doc(bicycle.activeTransactionId);
    const txSnap = await tx.get(txRef);
    if (!txSnap.exists || txSnap.data()?.status !== "active") {
      throw new ReturnError("The active transaction for this bicycle could not be found.");
    }

    const txData = txSnap.data()!;
    const studentRef = studentsCollection(schoolId).doc(txData.studentId);
    const issueDate = (txData.issueDate as Timestamp).toDate();
    const rentalFee = calculateRentalFee(issueDate);

    tx.update(txRef, {
      status: "completed",
      actualReturnDate: FieldValue.serverTimestamp(),
      returnedBy: actorUid,
      returnCondition: input.returnCondition,
      rentalFee,
      notes: input.notes || txData.notes || null,
    });

    tx.update(bicycleRef, {
      status: input.damaged ? "Maintenance" : "Available",
      activeTransactionId: null,
    });

    tx.update(studentRef, { activeTransactionId: null });

    return { transactionId: txRef.id as string, rentalFee };
  });

  if (input.damaged) {
    await reportDamageFromReturn(schoolId, {
      bicycleId: input.bicycleId,
      description: input.notes || "Damage reported at return.",
      reportedBy: actorUid,
    });
  }

  return result;
}

export async function getActiveTransactionByBicycle(
  schoolId: string,
  bicycleId: string
): Promise<Transaction | null> {
  const bicycle = await bicyclesCollection(schoolId).doc(bicycleId).get();
  const activeId = bicycle.data()?.activeTransactionId;
  if (!activeId) return null;
  const doc = await transactionsCollection(schoolId).doc(activeId).get();
  return doc.exists ? toTransaction(doc) : null;
}

export async function getActiveTransactionByStudent(
  schoolId: string,
  studentId: string
): Promise<Transaction | null> {
  const student = await studentsCollection(schoolId).doc(studentId).get();
  const activeId = student.data()?.activeTransactionId;
  if (!activeId) return null;
  const doc = await transactionsCollection(schoolId).doc(activeId).get();
  return doc.exists ? toTransaction(doc) : null;
}

export async function listTransactions(
  schoolId: string,
  filters: TransactionFilterInput = {}
): Promise<TransactionWithDetails[]> {
  let query: FirebaseFirestore.Query = transactionsCollection(schoolId);

  if (filters.status) query = query.where("status", "==", filters.status);
  if (filters.studentId) query = query.where("studentId", "==", filters.studentId);
  if (filters.bicycleId) query = query.where("bicycleId", "==", filters.bicycleId);

  const [txSnap, studentsSnap, bicyclesSnap] = await Promise.all([
    query.get(),
    studentsCollection(schoolId).get(),
    bicyclesCollection(schoolId).get(),
  ]);

  const studentMap = new Map(studentsSnap.docs.map((d) => [d.id, d.data()]));
  const bicycleMap = new Map(bicyclesSnap.docs.map((d) => [d.id, d.data()]));

  let transactions = txSnap.docs.map((doc) => {
    const base = toTransaction(doc);
    const student = studentMap.get(base.studentId);
    const bicycle = bicycleMap.get(base.bicycleId);
    return {
      ...base,
      studentName: student?.name ?? "Unknown",
      studentClass: student?.class ?? "—",
      bicycleLabel: bicycle ? `${base.bicycleId} (${bicycle.brand})` : base.bicycleId,
    } satisfies TransactionWithDetails;
  });

  transactions.sort((a, b) => b.issueDate.localeCompare(a.issueDate));

  if (filters.from) {
    transactions = transactions.filter((t) => t.issueDate >= filters.from!);
  }
  if (filters.to) {
    transactions = transactions.filter((t) => t.issueDate <= filters.to!);
  }
  if (filters.search) {
    const term = filters.search.trim().toLowerCase();
    transactions = transactions.filter(
      (t) =>
        t.studentName.toLowerCase().includes(term) ||
        t.studentId.toLowerCase().includes(term) ||
        t.bicycleId.toLowerCase().includes(term)
    );
  }

  return transactions;
}
