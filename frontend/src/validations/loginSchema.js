import { z } from "zod";

export const loginSchema = z.object({
    username: z
        .string()
        .trim()
        .min(3, "Enter a valid username"),

    password: z
        .string()
        .min(8, "Enter a valid password"),
});