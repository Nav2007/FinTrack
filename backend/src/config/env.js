require("dotenv").config();
const { z } = require("zod");

const schema = z.object({
    PORT: z.coerce.number().int().positive().default(5000),
    DB_HOST: z.string().min(1),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string(),
    DB_PORT: z.coerce.number().int().positive().default(3306),
    DB_NAME: z.string().min(1),
    DB_TEST_NAME: z.string().min(1).optional(),
    JWT_SECRET_KEY: z.string().min(32),
    JWT_EXPIRES_IN: z.string().regex(/^\d+(ms|s|m|h|d|w|y)$/i).default("1d"),
    CORS_ORIGINS: z.string().default("http://localhost:5173")
});

const result = schema.safeParse(process.env);
if (!result.success) {
    const details = result.error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
}
if (process.env.NODE_ENV === "test" && !result.data.DB_TEST_NAME) {
    throw new Error("DB_TEST_NAME is required when NODE_ENV=test");
}

module.exports = {
    ...result.data,
    databaseName: process.env.NODE_ENV === "test"
        ? result.data.DB_TEST_NAME
        : result.data.DB_NAME,
    corsOrigins: result.data.CORS_ORIGINS.split(",").map(origin => origin.trim()).filter(Boolean)
};
