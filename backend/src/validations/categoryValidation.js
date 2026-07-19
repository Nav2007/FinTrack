const {z}=require("zod")
const categoryValidationSchema=z.object({
    type:z.enum(["income","expense"]),
    name:z.string().trim().min(3,"A category name must be at least 3 characters long.").max(50,"A category name cannot be longer than 50.")
})
