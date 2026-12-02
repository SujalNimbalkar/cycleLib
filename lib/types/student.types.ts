export type StudentStatus = "Active" | "Inactive";

export interface Student {
  studentId: string;
  name: string;
  class: string;
  school: string;
  village: string;
  guardianName: string;
  guardianContact?: string | null;
  address: string;
  status: StudentStatus;
  qrIdentifier: string;
  activeTransactionId: string | null;
  registrationDate: string;
  createdAt: string;
}
