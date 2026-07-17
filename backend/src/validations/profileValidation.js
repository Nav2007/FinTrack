const { z } = require("zod");

const profileSchema = z.object({
    firstName: z.string().trim().min(1).max(20),
    lastName: z.string().trim().max(20).optional().or(z.literal("")),
    currency: z.string().length(3),
    profilePhoto: z.string().trim().optional().nullable()
});

const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8)
}).superRefine((data, ctx) => {

    if (data.newPassword !== data.confirmPassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["confirmPassword"],
            message: "Passwords do not match."
        });
    }

    if (data.currentPassword === data.newPassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["newPassword"],
            message: "New password must be different."
        });
    }

});

module.exports = {
    profileSchema,
    changePasswordSchema
};