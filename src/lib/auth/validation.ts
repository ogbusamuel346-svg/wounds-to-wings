import { z } from "zod";

export const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(10).max(128),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const emailOnlySchema = z.object({
  email: z.email().max(254).transform((value) => value.toLowerCase()),
});

export const tokenSchema = z.object({ token: z.string().min(32).max(128) });

export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(128),
  password: z.string().min(10).max(128),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
