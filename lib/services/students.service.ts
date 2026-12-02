import "server-only";
import { FieldValue, type DocumentSnapshot } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase/admin";
import { getNextSequenceInTransaction } from "@/lib/services/counters.service";
import { generateStudentQrIdentifier } from "@/lib/utils/qr-id";
import type { Student } from "@/lib/types/student.types";
import type { StudentFilterInput, StudentFormInput } from "@/lib/validations/student.schema";

function schoolDoc(schoolId: string) {
  return adminDb.collection("schools").doc(schoolId);
}

function studentsCollection(schoolId: string) {
  return schoolDoc(schoolId).collection("students");
}

function toIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") return value;
  const maybeDate = value as { toDate?: () => Date };
  return maybeDate.toDate ? maybeDate.toDate().toISOString() : new Date(value as never).toISOString();
}

function toStudent(doc: DocumentSnapshot): Student {
  const data = doc.data()!;
  return {
    studentId: doc.id,
    name: data.name,
    class: data.class,
    school: data.school,
    village: data.village,
    guardianName: data.guardianName,
    guardianContact: data.guardianContact ?? null,
    address: data.address,
    status: data.status,
    qrIdentifier: data.qrIdentifier,
    activeTransactionId: data.activeTransactionId ?? null,
    registrationDate: toIso(data.registrationDate),
    createdAt: toIso(data.createdAt),
  };
}

export async function createStudent(schoolId: string, input: StudentFormInput): Promise<Student> {
  const newId = await adminDb.runTransaction(async (tx) => {
    const seq = await getNextSequenceInTransaction(tx, schoolId, "studentCounter");
    const id = `STU-${String(seq).padStart(4, "0")}`;
    tx.set(studentsCollection(schoolId).doc(id), {
      name: input.name,
      class: input.class,
      school: input.school,
      village: input.village,
      guardianName: input.guardianName,
      guardianContact: input.guardianContact || null,
      address: input.address,
      status: input.status ?? "Active",
      qrIdentifier: generateStudentQrIdentifier(),
      activeTransactionId: null,
      registrationDate: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    });
    return id;
  });

  const doc = await studentsCollection(schoolId).doc(newId).get();
  return toStudent(doc);
}

export async function updateStudent(
  schoolId: string,
  studentId: string,
  input: StudentFormInput
): Promise<Student> {
  const ref = studentsCollection(schoolId).doc(studentId);
  await ref.update({
    name: input.name,
    class: input.class,
    school: input.school,
    village: input.village,
    guardianName: input.guardianName,
    guardianContact: input.guardianContact || null,
    address: input.address,
    status: input.status ?? "Active",
  });
  const doc = await ref.get();
  return toStudent(doc);
}

export async function setStudentStatus(
  schoolId: string,
  studentId: string,
  status: "Active" | "Inactive"
) {
  await studentsCollection(schoolId).doc(studentId).update({ status });
}

export async function getStudentById(schoolId: string, studentId: string): Promise<Student | null> {
  const doc = await studentsCollection(schoolId).doc(studentId).get();
  return doc.exists ? toStudent(doc) : null;
}

export async function getStudentByQr(schoolId: string, qrIdentifier: string): Promise<Student | null> {
  const snap = await studentsCollection(schoolId)
    .where("qrIdentifier", "==", qrIdentifier)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return toStudent(snap.docs[0]);
}

export async function listStudents(
  schoolId: string,
  filters: StudentFilterInput = {}
): Promise<Student[]> {
  let query: FirebaseFirestore.Query = studentsCollection(schoolId);

  if (filters.village) query = query.where("village", "==", filters.village);
  if (filters.class) query = query.where("class", "==", filters.class);
  if (filters.status) query = query.where("status", "==", filters.status);

  const snap = await query.get();
  let students = snap.docs.map(toStudent);
  students.sort((a, b) => a.name.localeCompare(b.name));

  if (filters.search) {
    const term = filters.search.trim().toLowerCase();
    students = students.filter(
      (s) =>
        s.name.toLowerCase().includes(term) || s.studentId.toLowerCase().includes(term)
    );
  }

  return students;
}

export async function getStudentBorrowingHistory(schoolId: string, studentId: string) {
  const snap = await schoolDoc(schoolId)
    .collection("transactions")
    .where("studentId", "==", studentId)
    .get();
  // Loosely-shaped aggregation output — see reports.service.ts#loadAll for why.
  /* eslint-disable @typescript-eslint/no-explicit-any */
  return snap.docs
    .map((d) => ({ transactionId: d.id, ...d.data() }) as Record<string, any>)
    .sort((a, b) => String(b.issueDate).localeCompare(String(a.issueDate)));
  /* eslint-enable @typescript-eslint/no-explicit-any */
}

export async function listDistinctVillages(schoolId: string): Promise<string[]> {
  const snap = await studentsCollection(schoolId).get();
  return Array.from(new Set(snap.docs.map((d) => d.data().village as string))).sort();
}

export async function listDistinctClasses(schoolId: string): Promise<string[]> {
  const snap = await studentsCollection(schoolId).get();
  return Array.from(new Set(snap.docs.map((d) => d.data().class as string))).sort();
}
