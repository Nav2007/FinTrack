process.env.NODE_ENV = 'test';
require('dotenv').config();
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const knexFactory = require('knex');
const env = require('../src/config/env');
const knexConfig = require('../knexfile');
const { Client, Pool } = require('pg');

const main = async () => {
    if (!env.DATABASE_URL_TEST) throw new Error('DATABASE_URL_TEST is required to run tests');
    const url = new URL(env.DATABASE_URL_TEST);
    if (!['localhost', '127.0.0.1'].includes(url.hostname) || !decodeURIComponent(url.pathname).toLowerCase().includes('test')) {
        throw new Error('Refusing to run tests: DATABASE_URL_TEST must target localhost and a database name containing "test"');
    }
    const databaseName = decodeURIComponent(url.pathname.slice(1));
    if (!/^[A-Za-z0-9_-]+$/.test(databaseName)) throw new Error('DATABASE_URL_TEST has an invalid database name');
    const adminUrl = new URL(env.DATABASE_URL_TEST);
    adminUrl.pathname = '/postgres';
    const admin = new Client({ connectionString: adminUrl.toString() });
    try {
        await admin.connect();
        const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname=$1', [databaseName]);
        if (!exists.rowCount) await admin.query(`CREATE DATABASE "${databaseName}"`);
    } finally { await admin.end(); }
    const knex = knexFactory(knexConfig);
    const pg = new Pool({ connectionString: env.DATABASE_URL_TEST });
    try {
        await knex.migrate.latest();
        const files = fs.readdirSync(path.join(__dirname, '..', 'tests'))
            .filter(file => file.endsWith('.test.js'))
            .sort()
            .map(file => path.join('tests', file));
        for (const file of files) {
            await pg.query('TRUNCATE TABLE audit_log,idempotency_keys,transactions,transfers,payees,categories,category_groups,accounts,users RESTART IDENTITY CASCADE');
            await knex.seed.run();
            const vitest = require.resolve('vitest/vitest.mjs');
            const result = spawnSync(process.execPath, [vitest, 'run', '--globals', file, '--testTimeout=30000', '--hookTimeout=30000'], {
                cwd: __dirname + '/..', env: process.env, stdio: 'inherit'
            });
            if (result.status !== 0) { process.exitCode = result.status ?? 1; return; }
        }
    } finally { await pg.end(); await knex.destroy(); }
};
main().catch(error => { console.error(error.message); process.exitCode = 1; });
