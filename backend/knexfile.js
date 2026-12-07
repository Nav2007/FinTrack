const env = require("./src/config/env");

module.exports = {
    client: "mysql2",
    connection: {
        host: env.DB_HOST,
        port: env.DB_PORT,
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        database: env.databaseName
    },
    migrations: { directory: "./db/migrations", tableName: "knex_migrations" },
    seeds: { directory: "./db/seeds" }
};
