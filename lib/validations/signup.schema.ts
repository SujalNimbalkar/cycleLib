import { z } from "zod";

export const signupSchema = z.object({
  schoolName: z.string().trim().min(2, "School name is required"),
  adminName: z.string().trim().min(2, "Your name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type SignupInput = z.infer<typeof signupSchema>;
