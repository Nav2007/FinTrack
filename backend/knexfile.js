const env = require('./src/config/env');
module.exports = {
    client: 'pg',
    connection: {
        connectionString: process.env.NODE_ENV === 'test'
            ? env.DATABASE_URL_TEST
            : (env.MIGRATION_DATABASE_URL || env.DATABASE_URL),
        ssl: env.PG_SSL ? { rejectUnauthorized: false } : undefined
    },
    pool: { min: 0, max: 5 },
    migrations: { directory: './db/migrations', tableName: 'knex_migrations' },
    seeds: { directory: './db/seeds' }
};
