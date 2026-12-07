const {z}=require("zod")
const creditAccountSchema=z.object({
    name: z.string().trim().min(1,"Enter account name").max(50,"Maximum 50 characters"),
    creditLimit: z.coerce.number().positive("Credit limit must be greater than 0").max(9999999999999.99).refine(
        value => /^\d+(?:\.\d{1,2})?$/.test(String(value)),
        "Credit limit can have at most two decimal places"
    ),
    currentOutstanding: z.coerce.number().min(0, "Outstanding cannot be negative").max(9999999999999.99).refine(
        value => /^\d+(?:\.\d{1,2})?$/.test(String(value)),
        "Outstanding can have at most two decimal places"
    ),
    dueDay: z.coerce.number().min(1, "Due day must be between 1 and 31").max(31, "Due day must be between 1 and 31")
}).refine(data => data.currentOutstanding <= data.creditLimit, {
    path: ["currentOutstanding"],
    message: "Outstanding cannot exceed the credit limit"
})
module.exports = {
    creditAccountSchema
};
