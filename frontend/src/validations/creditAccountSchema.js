import { z } from "zod";

export const creditAccountSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Account name is required")
        .max(50, "Account name cannot exceed 50 characters"),

    creditLimit: z.coerce
        .number()
        .positive("Credit limit must be greater than 0"),

    currentOutstanding: z.coerce
        .number()
        .min(0, "Outstanding amount cannot be negative"),

    dueDay: z.coerce
        .number()
        .int("Due day must be an integer")
        .min(1, "Due day must be between 1 and 31")
        .max(31, "Due day must be between 1 and 31"),

    color: z
        .string()
        .min(1, "Color is required"),
});