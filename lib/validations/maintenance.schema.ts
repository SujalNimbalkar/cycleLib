import { z } from "zod";

export const maintenanceCategories = [
  "Tyre puncture",
  "Brake problems",
  "Chain problems",
  "Pedal problems",
  "Seat problems",
  "Handle problems",
  "General servicing",
  "Other",
] as const;

export const reportDamageSchema = z.object({
  bicycleId: z.string().trim().min(1, "Scan or enter a bicycle ID"),
  category: z.enum(maintenanceCategories),
  description: z.string().trim().min(1, "Describe the problem"),
  notes: z.string().trim().optional(),
});

export type ReportDamageInput = z.infer<typeof reportDamageSchema>;

export const updateRepairSchema = z.object({
  maintenanceId: z.string().trim().min(1),
  repairDate: z.string().trim().optional(),
  repairCost: z.number().min(0).optional(),
  serviceProvider: z.string().trim().optional(),
  status: z.enum(["Pending", "In Progress", "Completed"]),
  notes: z.string().trim().optional(),
});

export type UpdateRepairInput = z.infer<typeof updateRepairSchema>;

export const maintenanceFilterSchema = z.object({
  search: z.string().optional(),
  status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
  bicycleId: z.string().optional(),
  category: z.string().optional(),
});

export type MaintenanceFilterInput = z.infer<typeof maintenanceFilterSchema>;
