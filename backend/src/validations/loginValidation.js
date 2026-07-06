const { z } = require("zod");

const loginSchema = z.object({
    username: z
        .string()
        .trim()
        .min(3, "Enter a valid username"),

    password: z
        .string()
        .min(8, "Enter a valid password"),
});

module.exports = {
    loginSchema,
};