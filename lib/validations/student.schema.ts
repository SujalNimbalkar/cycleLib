import { z } from "zod";

export const studentFormSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  class: z.string().trim().min(1, "Class is required"),
  school: z.string().trim().min(1, "School is required"),
  village: z.string().trim().min(1, "Village is required"),
  guardianName: z.string().trim().min(2, "Guardian name is required"),
  guardianContact: z.string().trim().optional(),
  address: z.string().trim().min(1, "Collection point / address is required"),
  status: z.enum(["Active", "Inactive"]),
});

export type StudentFormInput = z.infer<typeof studentFormSchema>;

export const studentFilterSchema = z.object({
  search: z.string().optional(),
  village: z.string().optional(),
  class: z.string().optional(),
  status: z.enum(["Active", "Inactive"]).optional(),
});

export type StudentFilterInput = z.infer<typeof studentFilterSchema>;
