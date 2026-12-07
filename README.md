# FinTrack

FinTrack is a personal finance tracker with a React/Vite frontend and a Node.js/Express API. PostgreSQL stores application data. The API uses parameterized SQL through `pg`; Knex is used only for migrations and seeds.

## Stack

- React, Vite, React Router, React Hook Form, Zod, and Recharts/ApexCharts
- Node.js, Express, Zod, bcryptjs, JWT, and Pino
- PostgreSQL 16, `pg` connection pool, and Knex migrations/seeds
- Vitest and Supertest for API tests

## Local setup

1. Install Node.js 20 or newer, npm, and Docker Desktop.
2. From the repository root, start PostgreSQL: `docker compose up -d`. Compose publishes PostgreSQL at `127.0.0.1:5433` on your computer (port `5432` inside the container), creates `fintrack_dev` and `fintrack_test`, and stores database files in a named volume.
3. Copy `backend/.env.example` to `backend/.env`. The example uses the Compose defaults. Replace the JWT secret with a random value before sharing the environment.
4. In `backend`, run `npm install`, `npm run migrate`, `npm run seed`, then `npm run dev`.
5. In `frontend`, run `npm install` and `npm run dev`. Vite serves the UI at `http://localhost:5173`.

`DATABASE_URL` selects the application database. `DATABASE_URL_TEST` selects a separate local test database. `MIGRATION_DATABASE_URL` optionally overrides the URL used by Knex migrations and seeds. `PG_SSL=true` enables TLS for hosted PostgreSQL; `PG_POOL_MAX` sets the pool size (at least 5; production defaults to 10). `CORS_ORIGINS` is a comma-separated list of allowed frontend origins. `PORT`, `JWT_SECRET_KEY`, and `JWT_EXPIRES_IN` configure the API and tokens.

## Commands

Run from `backend` unless noted:

- `npm run dev` — start the API with nodemon
- `npm start` — start the API
- `npm run migrate` / `npm run seed` — apply schema migrations / global seed data
- `npm test` — migrate and seed the test database, then run the API tests
- From `frontend`, `npm run lint` and `npm run build` — check and build the UI
- `npm run migrate:prod` / `npm run seed:prod` — apply schema and seed data to the configured hosted database

The test runner creates the test database if it is missing, then refuses to connect unless `DATABASE_URL_TEST` points to `localhost` or `127.0.0.1` and its database name contains `test`. It migrates and seeds that database and truncates application tables before each test file. Keep this URL dedicated to tests.

## Architecture

Express routes authenticate JWTs and validate request bodies and query parameters with Zod. Services use user-scoped SQL and `runInTransaction` for multi-statement writes. Amounts are stored as `NUMERIC(15,2)` and converted to/from integer minor units by `backend/src/utils/money.js`; PostgreSQL numeric results remain strings until converted. Transaction instants are stored in `txn_datetime`; `txn_date` stores the user's local calendar date and is used for date filters and analytics. PostgreSQL RLS is enabled on application tables without policies; the API connects as the table owner and enforces user authorization in its SQL.

The v2 schema is documented in [docs/schema.md](docs/schema.md).

## Schema overview

The central tables are `users`, unified `accounts`, `category_groups`, `categories`, `payees`, `transactions`, and `transfers`. Transactions reference accounts and optionally a payee and category. Credit card balances are signed: a negative balance represents an amount owed. `idempotency_keys` and `audit_log` are available for request replay and audit records. Global categories have a null `user_id`; custom categories belong to a user.

## Hosted PostgreSQL (Supabase / Neon)

1. Create a PostgreSQL project in Supabase or Neon and set a strong database password.
2. Copy the PostgreSQL **Session pooler** connection string from the provider's connection settings (Supabase's session pooler supports IPv4). Put it in `DATABASE_URL`; set `PG_SSL=true`. This enables TLS with `rejectUnauthorized: false` for the hosted pooler certificate chain. Never commit the URL or place it in client-side Vite variables.
3. From `backend`, set the environment variables and run `npm run migrate:prod`, then `npm run seed:prod`. If migration access needs a separate direct connection, set `MIGRATION_DATABASE_URL`; otherwise migrations use `DATABASE_URL`.
4. Verify row-level security is enabled in the provider SQL editor:

   ```sql
   SELECT tablename, rowsecurity
   FROM pg_tables
   WHERE schemaname = 'public'
     AND tablename IN ('users','category_groups','categories','accounts','payees','transactions','transfers','idempotency_keys','audit_log')
   ORDER BY tablename;
   ```

Every listed application table should show `rowsecurity = true`. This project uses plain PostgreSQL and its own JWT authorization; it does not use Supabase client libraries or Supabase Auth. Pooler-compatible application code avoids session-level settings, named prepared statements, advisory locks, and `LISTEN`/`NOTIFY`.
