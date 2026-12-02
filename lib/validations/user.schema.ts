import { z } from "zod";

export const createTeacherSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "teacher"]),
});

export type CreateTeacherInput = z.infer<typeof createTeacherSchema>;
