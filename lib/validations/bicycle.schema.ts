import { z } from "zod";

export const bicycleFormSchema = z.object({
  brand: z.string().trim().min(1, "Brand/model is required"),
  model: z.string().trim().min(1, "Model is required"),
  type: z.string().trim().min(1, "Bicycle type is required"),
  condition: z.string().trim().min(1, "Condition is required"),
  location: z.string().trim().min(1, "Collection point is required"),
  acquisitionType: z.enum(["Donated", "Purchased", "Sponsored"]),
  donorName: z.string().trim().optional(),
});

export type BicycleFormInput = z.infer<typeof bicycleFormSchema>;

export const bicycleFilterSchema = z.object({
  search: z.string().optional(),
  status: z.enum(["Available", "Borrowed", "Maintenance", "Inactive"]).optional(),
  condition: z.string().optional(),
  location: z.string().optional(),
});

export type BicycleFilterInput = z.infer<typeof bicycleFilterSchema>;

export const bicycleStatusSchema = z.object({
  bicycleId: z.string(),
  status: z.enum(["Available", "Borrowed", "Maintenance", "Inactive"]),
});
