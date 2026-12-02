import { z } from "zod";

export const issueBicycleSchema = z.object({
  studentId: z.string().trim().min(1, "Scan or enter a student ID"),
  bicycleId: z.string().trim().min(1, "Scan or enter a bicycle ID"),
  expectedReturnDate: z.string().trim().min(1, "Expected return date is required"),
  issueCondition: z.string().trim().min(1, "Note the bicycle's condition at issue"),
  notes: z.string().trim().optional(),
});

export type IssueBicycleInput = z.infer<typeof issueBicycleSchema>;

export const returnBicycleSchema = z.object({
  bicycleId: z.string().trim().min(1, "Scan or enter a bicycle ID"),
  returnCondition: z.string().trim().min(1, "Note the bicycle's condition at return"),
  damaged: z.boolean(),
  notes: z.string().trim().optional(),
});

export type ReturnBicycleInput = z.infer<typeof returnBicycleSchema>;

export const transactionFilterSchema = z.object({
  search: z.string().optional(),
  studentId: z.string().optional(),
  bicycleId: z.string().optional(),
  status: z.enum(["active", "completed"]).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export type TransactionFilterInput = z.infer<typeof transactionFilterSchema>;
