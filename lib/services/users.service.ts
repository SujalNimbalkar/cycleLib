import "server-only";
import { FieldValue, type DocumentSnapshot } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import type { UserRecord } from "@/lib/types/user.types";
import type { CreateTeacherInput } from "@/lib/validations/user.schema";
import type { SignupInput } from "@/lib/validations/signup.schema";

function usersCollection(schoolId: string) {
  return adminDb.collection("schools").doc(schoolId).collection("users");
}

function toIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") return value;
  const maybeDate = value as { toDate?: () => Date };
  return maybeDate.toDate ? maybeDate.toDate().toISOString() : new Date().toISOString();
}

function toUserRecord(doc: DocumentSnapshot): UserRecord {
  const data = doc.data()!;
  return {
    uid: doc.id,
    name: data.name,
    email: data.email,
    role: data.role,
    schoolId: data.schoolId,
    createdAt: toIso(data.createdAt),
  };
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/**
 * Creates a Firebase Auth user, sets its role + schoolId custom claims (used
 * by Firestore/Storage security rules, which can't cheaply read Firestore),
 * and writes the mirrored `schools/{schoolId}/users/{uid}` Firestore doc
 * (used by the app for display). If the Firestore write fails after the Auth
 * user was created, the Auth user is deleted so the two stores never diverge.
 */
export async function createTeacher(
  schoolId: string,
  input: CreateTeacherInput
): Promise<UserRecord> {
  const authUser = await adminAuth.createUser({
    email: input.email,
    password: input.password,
    displayName: input.name,
  });

  try {
    await adminAuth.setCustomUserClaims(authUser.uid, { role: input.role, schoolId });

    await usersCollection(schoolId).doc(authUser.uid).set({
      name: input.name,
      email: input.email,
      role: input.role,
      schoolId,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    await adminAuth.deleteUser(authUser.uid).catch(() => {});
    throw error;
  }

  const doc = await usersCollection(schoolId).doc(authUser.uid).get();
  return toUserRecord(doc);
}

/**
 * Self-service signup entry point: creates a brand-new school (tenant) plus
 * its first admin account in one go. Mirrors the create→claims→Firestore→
 * rollback-on-failure pattern in createTeacher above, but also creates the
 * `schools/{schoolId}` doc itself since no school exists yet to scope into.
 */
export async function createSchoolWithAdmin(input: SignupInput): Promise<UserRecord> {
  const schoolId = `${slugify(input.schoolName) || "school"}-${Math.random().toString(36).slice(2, 8)}`;

  const authUser = await adminAuth.createUser({
    email: input.email,
    password: input.password,
    displayName: input.adminName,
  });

  try {
    await adminAuth.setCustomUserClaims(authUser.uid, { role: "admin", schoolId });

    const batch = adminDb.batch();
    batch.set(adminDb.collection("schools").doc(schoolId), {
      name: input.schoolName,
      createdAt: FieldValue.serverTimestamp(),
    });
    batch.set(usersCollection(schoolId).doc(authUser.uid), {
      name: input.adminName,
      email: input.email,
      role: "admin",
      schoolId,
      createdAt: FieldValue.serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    await adminAuth.deleteUser(authUser.uid).catch(() => {});
    throw error;
  }

  const doc = await usersCollection(schoolId).doc(authUser.uid).get();
  return toUserRecord(doc);
}

export async function listTeachers(schoolId: string): Promise<UserRecord[]> {
  const snap = await usersCollection(schoolId).get();
  return snap.docs.map(toUserRecord).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getUserByUid(schoolId: string, uid: string): Promise<UserRecord | null> {
  const doc = await usersCollection(schoolId).doc(uid).get();
  return doc.exists ? toUserRecord(doc) : null;
}
