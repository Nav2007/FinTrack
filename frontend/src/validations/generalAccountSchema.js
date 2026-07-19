import { z } from "zod";

export const generalAccountSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Account name is required")
        .max(50, "Account name cannot exceed 50 characters"),

    openingBalance: z.coerce
        .number()
        .min(0, "Opening balance cannot be negative"),

    color: z
        .string()
        .min(1, "Color is required"),
});