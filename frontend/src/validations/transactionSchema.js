import { z } from "zod";
import dayjs from "dayjs";

export const transactionSchema = z.object({
    accountId: z.coerce
        .number()
        .int()
        .positive("Please select an account."),

    transactionType: z.enum(["income", "expense"], {
        required_error: "Please select a transaction type.",
    }),

    categoryId: z.coerce
        .number()
        .int()
        .positive("Please select a category."),

    amount: z.string()
        .regex(/^\d+(?:\.\d{1,2})?$/, "Use a valid amount with up to two decimal places.")
        .refine((value) => { const [whole, fraction = ""] = value.split("."); return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0")) > 0n; }, "Amount must be greater than 0."),

    description: z
        .string()
        .trim()
        .max(255, "Description cannot exceed 255 characters.")
        .optional()
        .or(z.literal("")),

    payeeName: z.string().trim().max(100).optional().or(z.literal("")),

    transactionDateTime: z
    .custom(
        (value) => dayjs.isDayjs(value) && value.isValid(),
        "Please select a valid date and time."
    ),
});
