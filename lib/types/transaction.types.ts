export type TransactionStatus = "active" | "completed";

export interface Transaction {
  transactionId: string;
  studentId: string;
  bicycleId: string;
  issueDate: string;
  expectedReturnDate: string;
  actualReturnDate: string | null;
  issuedBy: string;
  returnedBy: string | null;
  issueCondition: string;
  returnCondition: string | null;
  status: TransactionStatus;
  /** Computed at return time: (issueDate → actualReturnDate in days) × RENTAL_FEE_PER_DAY, 0 while still active. */
  rentalFee: number;
  notes?: string | null;
}

export interface TransactionWithDetails extends Transaction {
  studentName: string;
  studentClass: string;
  bicycleLabel: string;
}
