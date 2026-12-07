process.env.NODE_ENV = "test";
require("dotenv").config();

const { spawnSync } = require("node:child_process");
const mysql = require("mysql2/promise");
const knexFactory = require("knex");
const env = require("../src/config/env");
const knexConfig = require("../knexfile");

const main = async () => {
    if (!env.DB_TEST_NAME || env.DB_TEST_NAME === env.DB_NAME) {
        throw new Error("Set DB_TEST_NAME to a dedicated database different from DB_NAME");
    }
    if (!/^[A-Za-z0-9_]+$/.test(env.DB_TEST_NAME)) {
        throw new Error("DB_TEST_NAME may contain only letters, digits, and underscores");
    }
    const connection = await mysql.createConnection({
        host: env.DB_HOST, port: env.DB_PORT, user: env.DB_USER, password: env.DB_PASSWORD
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${env.DB_TEST_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.end();

    const knex = knexFactory(knexConfig);
    try {
        await knex.migrate.latest();
        await knex.seed.run();
        await knex("transactions").del();
        await knex("general_accounts").del();
        await knex("credit_accounts").del();
        await knex("categories").whereNotNull("user_id").del();
        await knex("users").del();
    } finally {
        await knex.destroy();
    }

    const vitest = require.resolve("vitest/vitest.mjs");
    const result = spawnSync(process.execPath, [vitest, "run", "--testTimeout=30000", "--hookTimeout=30000"], {
        cwd: __dirname + "/..",
        env: process.env,
        stdio: "inherit"
    });
    process.exitCode = result.status ?? 1;
};

main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
