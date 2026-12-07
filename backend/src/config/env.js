require('dotenv').config();
const { z } = require('zod');

const schema = z.object({
    PORT: z.coerce.number().int().positive().default(5000),
    DATABASE_URL: z.string().url(),
    DATABASE_URL_TEST: z.string().url().optional(),
    MIGRATION_DATABASE_URL: z.preprocess(value => value === '' ? undefined : value, z.string().url().optional()),
    PG_SSL: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
    PG_POOL_MAX: z.coerce.number().int().min(5).default(process.env.NODE_ENV === 'production' ? 10 : 5),
    JWT_SECRET_KEY: z.string().min(32),
    JWT_EXPIRES_IN: z.string().regex(/^\d+(ms|s|m|h|d|w|y)$/i).default('1d'),
    CORS_ORIGINS: z.string().default('http://localhost:5173')
});

const result = schema.safeParse(process.env);
if (!result.success) {
    const details = result.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
}
module.exports = {
    ...result.data,
    corsOrigins: result.data.CORS_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean)
};
