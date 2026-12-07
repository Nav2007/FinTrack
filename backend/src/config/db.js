const { Pool, types } = require('pg');
const env = require('./env');

// PostgreSQL DATE is a calendar date, not an instant. NUMERIC remains text so
// money is always converted through the minor-unit helpers.
types.setTypeParser(1082, value => value);
types.setTypeParser(1700, value => value);

const pool = new Pool({
    connectionString: process.env.NODE_ENV === 'test' ? env.DATABASE_URL_TEST : env.DATABASE_URL,
    ssl: env.PG_SSL ? { rejectUnauthorized: false } : undefined,
    max: env.PG_POOL_MAX,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
});
pool.on('error', error => require('./logger').error({ err: error }, 'Unexpected idle PostgreSQL client error'));

const runInTransaction = async fn => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await fn(client);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        try { await client.query('ROLLBACK'); } catch (rollbackError) {
            require('./logger').error({ err: rollbackError }, 'Transaction rollback failed');
        }
        throw error;
    } finally {
        client.release();
    }
};

module.exports = pool;
module.exports.runInTransaction = runInTransaction;
