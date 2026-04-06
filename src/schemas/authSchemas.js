import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Min 6 chars"),
});

export const registerSchema = z.object({
  firstName: z.string().min(2, "Min 2 chars"),
  lastName: z.string().min(2, "Min 2 chars"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Min 6 chars"),
});
