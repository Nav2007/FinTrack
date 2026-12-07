# FinTrack as-built report

Read-only source review of the repository as it stands on 2026-12-04. No application, build, lint, or tests were run for this report. The backend `.env` exists, but its values were not read or disclosed. There was no original `schema.sql`; migrations and the reconstructed SQL file are the available schema record.

## Assumptions and limits (read first)

`backend/db/reconstructed_schema.sql` explicitly calls itself reconstructed. The migration baseline closely matches it, but it is not evidence of the prior/live database. Types, lengths, nullability, defaults, and enums listed below are what the checked-in migrations create, not independently verified facts about any existing MySQL database. Seed category names are proposed seed data, not names recovered from an unavailable original schema. No data samples or live DB inspection were performed. Unknown operational state (whether migrations were applied, what rows exist, and whether a deployment database matches the migrations) is **unknown**.

The concrete schema decisions embodied in these files, and therefore assumptions about the intended data model, are: MySQL 8/InnoDB and `utf8mb4_unicode_ci`; unsigned auto-increment integer identifiers; names and lengths listed below; nullable `users.last_name`, `users.profile_photo`, and `categories.user_id`; currencies are `CHAR(3)` default `INR`; `is_archived` defaults false; timestamps default to current time; account/category/transaction enum values follow current API validation; colors are strings; transaction `account_id` is polymorphic across general and credit account tables and intentionally has no FK. The baseline starts money as `FLOAT`; migration 002 changes these money columns to `DECIMAL(15,2)`. These choices are code facts about fresh migrations, but remain assumptions about any pre-existing DB. The schema cannot enforce that a transaction's polymorphic account belongs to its user. Category seed names and the assumption that MySQL 8 supports the descending index syntax are also unverified against a running target DB.

## 1. Stack and runtime

| Area | Implemented |
|---|---|
| Frontend | React 19, Vite 8, React Router, Axios, React Hook Form + Zod, MUI date pickers, Tailwind 4, ApexCharts (`react-apexcharts`), Lucide icons. `frontend/src/main.jsx` mounts the app. |
| Backend | Node.js CommonJS, Express 5, Zod validation, bcryptjs, JWT, Pino. `backend/server.js` starts `backend/src/app.js`. |
| Database | MySQL, `mysql2/promise` pool in `backend/src/config/db.js`; raw parameterized mysql2 SQL is used by services. Knex is used for migrations and seeds only (`backend/knexfile.js`). No ORM is used. |
| Tests | Vitest + Supertest, in `backend/tests/transactions.test.js`; runner `backend/scripts/run-tests.js`. |

### Local commands and scripts

Run MySQL first and configure backend environment (see vars below). From `backend/`: `npm install`, `npm run migrate`, `npm run seed`, then `npm run dev` for nodemon or `npm start`. API defaults to port 5000. From `frontend/`: `npm install`, `npm run dev`; Vite defaults to port 5173. `npm run build` creates the static build and `npm run preview` serves it locally. Tests are run from `backend/` with `npm test`; runner sets `NODE_ENV=test`, creates the distinct `DB_TEST_NAME` database if absent, migrates and seeds it, clears its app tables, and starts Vitest. It does not drop that database. Ensure `DB_TEST_NAME` is a disposable database name different from `DB_NAME`.

| Package | Script | Effect |
|---|---|---|
| backend | `start` | `node server.js` |
| backend | `dev` | `nodemon server.js` |
| backend | `migrate` | `knex migrate:latest --knexfile knexfile.js` |
| backend | `migrate:rollback` | `knex migrate:rollback --knexfile knexfile.js` (latest batch) |
| backend | `seed` | `knex seed:run --knexfile knexfile.js` |
| backend | `test` | `node scripts/run-tests.js` |
| frontend | `dev` | `vite` |
| frontend | `build` | `vite build` |
| frontend | `lint` | `eslint .` |
| frontend | `preview` | `vite preview` |

| Environment variable | Read by / purpose |
|---|---|
| `PORT` | Backend listener port; positive integer; default `5000`. |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection host, user, password, and app database; host/user/name required and password may be empty. |
| `DB_PORT` | MySQL port; default `3306`. |
| `DB_TEST_NAME` | Optional outside tests; required when `NODE_ENV=test`; must differ from app DB in test runner. |
| `JWT_SECRET_KEY` | Required, minimum 32 characters; JWT signing and verification. |
| `JWT_EXPIRES_IN` | JWT lifetime string matching number plus `ms/s/m/h/d/w/y`; default `1d`. |
| `CORS_ORIGINS` | Comma-separated exact allowed origins; defaults to `http://localhost:5173`. |
| `NODE_ENV` | Selects `DB_TEST_NAME` when exactly `test`; enables the test env requirement. |
| `VITE_API_BASE_URL` | Frontend API base; example file sets `http://localhost:5000/api`; code falls back to same URL if unset. |

`dotenv` is loaded by backend `src/config/env.js`; Zod validates at module startup. Frontend env sample is `frontend/.env.example`. There is a backend `.env` on disk; secrets were deliberately not read. `backend/.env.example` is absent in the current repository.

## 2. Complete data model

The table below is the schema created on a **fresh** migration. `001_baseline.js` creates the tables; `002_hardening.js` alters money types and adds constraints/indexes. The baseline `.sql` file describes the reconstructed baseline, not a verified dump.

| Table | Columns (type; nullability; default) | Keys and purpose |
|---|---|---|
| `users` | `id INT UNSIGNED` auto increment; `first_name VARCHAR(100) NOT NULL`; `last_name VARCHAR(100) NULL`; `username VARCHAR(20) NOT NULL`; `email VARCHAR(255) NOT NULL`; `password_hash VARCHAR(255) NOT NULL`; `currency CHAR(3) NOT NULL DEFAULT 'INR'`; `profile_photo TEXT NULL`; `created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` | PK `id`; unique `username`, unique `email`. Identity and login/profile data. |
| `general_accounts` | `id INT UNSIGNED` auto increment; `user_id INT UNSIGNED NOT NULL`; `name VARCHAR(50) NOT NULL`; `opening_balance DECIMAL(15,2) NOT NULL DEFAULT 0`; `current_balance DECIMAL(15,2) NOT NULL DEFAULT 0`; `currency CHAR(3) NOT NULL DEFAULT 'INR'`; `color VARCHAR(32) NOT NULL`; `is_archived BOOLEAN NOT NULL DEFAULT FALSE`; `created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` | PK `id`; unique `(user_id,name)`; FK `user_id -> users.id ON DELETE CASCADE`. User-owned cash/bank-like balance account. |
| `credit_accounts` | `id INT UNSIGNED` auto increment; `user_id INT UNSIGNED NOT NULL`; `name VARCHAR(50) NOT NULL`; `credit_limit DECIMAL(15,2) NOT NULL`; `opening_outstanding DECIMAL(15,2) NOT NULL DEFAULT 0`; `current_outstanding DECIMAL(15,2) NOT NULL DEFAULT 0`; `due_day TINYINT UNSIGNED NOT NULL`; `currency CHAR(3) NOT NULL DEFAULT 'INR'`; `color VARCHAR(32) NOT NULL`; `is_archived BOOLEAN NOT NULL DEFAULT FALSE`; `created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` | PK `id`; unique `(user_id,name)`; FK `user_id -> users.id ON DELETE CASCADE`. Credit ceiling and cached amount owed. |
| `categories` | `id INT UNSIGNED` auto increment; `user_id INT UNSIGNED NULL`; `type ENUM('income','expense') NOT NULL`; `name VARCHAR(50) NOT NULL`; `created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` | PK `id`; unique `(user_id,name)`; FK `user_id -> users.id ON DELETE CASCADE`. `NULL` user means global category. MySQL unique indexes allow multiple NULL values, so this does not guarantee global names unique. |
| `transactions` | `id INT UNSIGNED` auto increment; `account_type ENUM('general','credit') NOT NULL`; `account_id INT UNSIGNED NOT NULL`; `transaction_type ENUM('income','expense') NOT NULL`; `category_id INT UNSIGNED NOT NULL`; `amount DECIMAL(15,2) NOT NULL`; `description VARCHAR(255) NOT NULL`; `user_id INT UNSIGNED NOT NULL`; `transaction_datetime DATETIME NOT NULL` | PK `id`; FK `user_id -> users.id ON DELETE CASCADE`; FK `category_id -> categories.id ON DELETE RESTRICT`. No account FK because `account_id` selects one of two tables via `account_type`. A transaction records one categorized amount. |

Indexes created by migration 002: `transactions_user_date_id_idx (user_id, transaction_datetime DESC, id DESC)`; `transactions_account_date_idx (account_id, transaction_datetime)`; `transactions_user_category_date_idx (user_id, category_id, transaction_datetime)`. Primary and unique constraints above also create indexes. No other explicit indexes appear in the migrations. `knex_migrations` and Knex lock metadata tables are generated by Knex, not application-domain tables.

Global categories inserted by `db/seeds/001_global_categories.js` if absent: expense: Food, Housing, Transportation, Utilities, Shopping, Healthcare, Education, Entertainment, Other; income: Salary, Freelance, Business, Investment, Gift, Other. Seed idempotency checks user-null, type, and name before each insert. These are choices in the seed, not established historical category requirements.

Relationship sketch:

```text
users 1 ──< general_accounts
users 1 ──< credit_accounts
users 1 ──< categories (custom; global category has user_id NULL)
users 1 ──< transactions
categories 1 ──< transactions (delete restricted while referenced)
transactions.account_type + account_id ──> general_accounts OR credit_accounts
                                           (polymorphic; no DB foreign key)
```

## 3. Domain rules and money handling

`general_accounts.current_balance` is a cached balance initialized from `opening_balance`. General-account income adds amount; expense subtracts and is rejected if it exceeds current balance. `credit_accounts.current_outstanding` is a cached debt value initialized from opening outstanding. A credit expense (purchase) increases debt and must remain at or below `credit_limit`; a credit income (payment) decreases debt and cannot exceed current outstanding. Available credit is `credit_limit - current_outstanding`.

`utils/money.js` parses decimal text into safe integer cents using `BigInt` (`toMinorUnits`) and formats cents as fixed decimal text (`fromMinorUnits`). Transaction and credit account services use this for comparisons and send decimal strings to MySQL. Actual persisted transaction and cached account money are DECIMAL after migration 002. Some API/reporting conversions convert results to JavaScript `Number`, so values can lose exact cent precision at extreme ranges; DECIMAL max value approaches Number's exact integer-cent range. Zod numbers also parse inputs as Number before lexical decimal-place validation, so very large inputs and exponent notation deserve additional scrutiny. Frontend displays numbers as Number.

`transactionServices.createTransaction` and `deleteTransaction` use a single acquired connection and `beginTransaction`/`commit`/`rollback`. Create locks the authenticated user's account row with `SELECT ... WHERE id=? AND user_id=? FOR UPDATE`; it locks matching owned-or-global category by ID/type with `FOR UPDATE`. It inserts transaction and updates the cached balance/outstanding before commit. Delete selects transaction by both transaction ID and token user ID `FOR UPDATE`, locks owned account row, reverses the corresponding cached amount, then deletes transaction by ID and user ID before commit. The account/category checks and updates are scoped. These transactions serialize writes on the selected account; account locks are acquired before category locks. No multi-account transfer exists.

Account creation is not wrapped in explicit DB transactions; it performs a duplicate pre-check then insert. Unique constraints close the concurrent duplicate race, with duplicate errors mapped to 409. Profile edits/password change are single updates after reads and have no encompassing transaction. Dashboard and analytics use independent queries; analytics queries run concurrently using `Promise.all`, so they need not represent one consistent DB snapshot.

Transactions are hard deleted and their cached balance impact is reversed. Accounts have `is_archived` and list queries hide archived rows, but no archive endpoint/action is present. Category removal is absent; DB RESTRICT protects referenced category rows. User deletion cascades accounts, categories, transactions, so category FK RESTRICT may interact with cascading user deletion depending on MySQL's cascade behavior; that path was not exercised. Cached balances are not recomputed from the transaction ledger and can drift if data is changed outside these service methods.

Transaction input is ISO datetime, future values rejected, then converted to UTC ISO and truncated to second precision for MySQL `DATETIME`. Date filters validate coercible dates and compare inclusive date boundaries after JavaScript local `setHours(00:00:00.000 / 23:59:59.999)`. The server's timezone handling for MySQL DATETIME and date filters is not explicitly configured; writes use UTC while filter boundaries use process-local time. `dashboardServices` recent activity has no date cutoff; analytics monthly trend covers all history and heatmap begins at `CURDATE() - 364 DAY` (365 calendar dates including today according to DB date). No user-selectable analytics date range exists.

## 4. API reference

All JSON APIs are mounted under `/api`. Authenticated routes require `Authorization: Bearer <JWT>`; `authenticate` verifies `JWT_SECRET_KEY` and services receive `req.user.userId`, not an identity supplied by caller. `validate`, `validateQuery`, and `validateParams` return 400 with `{errors: {field:[messages]}}` for Zod failures. Shared `errorHandler` responds `{message,field}` for service errors. 500 messages are generic; duplicate key is 409. Missing/non-owned transaction/account/category is 404 where the service uses `notFound`.

| Method and path | Auth / validation | Request and successful response |
|---|---|---|
| `POST /api/auth/register` | Public; `registerSchema` | Body: `firstName` min 2; optional `lastName`; username 3–20 alphanumeric/underscore; valid email; password min 8 with uppercase/lowercase/digit; optional currency exactly 3 chars, default INR. 201 `{"message":"Registration successful"}`. Duplicate username/email: 409 with matching field. |
| `POST /api/auth/login` | Public; `loginSchema` | Body username trimmed min 3, password min 8. 200 `{"message":"Login Successful","token":"<JWT>"}`. Unknown username or bad password: 400, respectively field username/password. |
| `GET /health` | Public | Pings MySQL with `SELECT 1`; 200 `{"status":"ok","database":"ok"}`; DB failure logs and returns 503 `{"status":"unavailable","database":"unavailable"}`. |
| `GET /api/accounts` | Auth | 200 `{"accounts":[{"id":7,"name":"Everyday","currentBalance":125.5,"currency":"INR","color":"#2563EB","type":"general"},{"id":8,"name":"Card","creditLimit":50000,"currentOutstanding":1000,"dueDay":10,"currency":"INR","color":"#7C3AED","type":"credit"}]}`. Actual arrays may be empty; archived accounts omitted. |
| `POST /api/accounts/general` | Auth; `generalAccountSchema` | Body `{name,openingBalance}`; name trimmed 1–50; amount >=0, max 2 decimals, bounded to DECIMAL maximum. 201 `{"message":"Account created successfully"}`. Duplicate is 400 from pre-check or 409 for unique race. |
| `POST /api/accounts/credit` | Auth; `creditAccountSchema` | Body `{name,creditLimit,currentOutstanding,dueDay}`; positive credit limit, nonnegative outstanding, both max 2 decimals and bounded; due day 1–31; outstanding <= limit. 201 same account-created response. Validation/business error 400; duplicate race 409. |
| `GET /api/categories` | Auth | 200 `{"categories":[{"id":1,"name":"Food","type":"expense"}]}` for own and global rows. |
| `POST /api/categories` | Auth; category schema | Body `{type:"expense"|"income",name}`; trimmed name 3–50 chars. 201 `{"message":"Category created successfully.","category":{"id":12,"name":"Fuel","type":"expense"}}`. Duplicate pre-check 400; race may map 409. |
| `POST /api/transactions` | Auth; transaction schema | Body `{accountType:"general"|"credit",accountId:1,transactionType:"expense"|"income",categoryId:1,amount:12.5,description:"Lunch",transactionDateTime:"2026-11-01T12:00:00.000Z"}`. IDs positive ints; amount >0/max 2 decimal/DECIMAL bounded; description trimmed 1–255 (frontend allows blank, creating a mismatch); ISO time cannot be future. 201 `{"message":"Transaction created successfully."}`. Invalid input/business balance 400; foreign/missing account/category 404. |
| `GET /api/transactions` | Auth; `filterSchema` query | Optional `minAmt`,`maxAmt` nonnegative; `startDate`,`endDate` valid nonfuture dates with start <= end; `accountId` and `accountType` supplied together (`general`/`credit`); `limit` integer 1–100 default 20; `cursor` string 1–512. 200 `{"message":"Transactions fetched successfully.","transactions":[{"id":21,"transactionType":"expense","amount":12.5,"description":"Lunch","transactionDateTime":"2026-11-01T12:00:00.000Z","accountType":"general","accountId":7,"categoryName":"Food","categoryType":"expense","accountName":"Everyday"}],"nextCursor":"eyJkYXRlIjoiLi4uIiwiaWQiOjIxfQ"}`. Cursor is base64url JSON `{date,id}`; order descending by `transaction_datetime,id`; fetches limit+1 and returns null cursor if no next page. Filters are retained when frontend requests later pages. |
| `DELETE /api/transactions/:transactionId` | Auth; positive integer param | 200 `{"message":"Transaction deleted successfully."}`; invalid ID 400; absent or another user's ID 404. Balance reversal and hard delete are atomic. |
| `GET /api/dashboard/` | Auth | Example shape shown in section 5; no query/body. |
| `GET /api/analytics/` | Auth | Example shape shown in section 5; no query/body. |
| `GET /api/profile/` | Auth | Returns profile fields and counts, example `{"firstName":"Asha","lastName":"Rao","username":"asha_1","email":"asha@example.test","currency":"INR","profilePhoto":null,"createdAt":"2026-01-01T00:00:00.000Z","stats":{"transactions":3,"generalAccounts":1,"creditAccounts":1,"customCategories":2}}`. |
| `PATCH /api/profile/` | Auth; profile schema | Body requires firstName 1–20, optional lastName <=20 or empty, currency length 3, optional nullable profilePhoto string (no max/URL validation). 200 `{"message":"Profile updated successfully."}`. |
| `PATCH /api/profile/change-password` | Auth; change password schema | Body currentPassword nonempty, newPassword >=8, confirmPassword >=8; must match and differ from current. 200 `{"message":"Password changed successfully."}`; wrong current password 400 field currentPassword. |

Every listed controller forwards errors to shared error handler except authentication middleware, which directly responds 401 `{message:"authentication required"}` or `{message:"Invalid token"}`. Login distinguishes nonexistent username from wrong password, which leaks account existence (an intentional UX feature requested earlier). No refresh-token endpoint exists.

## 5. Analytics and dashboard

### Dashboard endpoint: `GET /api/dashboard/`

`dashboardServices.dashboard(tokenUserId)` runs six queries: (1) `users.first_name WHERE id=?`; (2) latest five transactions by `t.user_id`, joining category and conditionally joining general/credit accounts for names, ordered by transaction datetime descending; (3) top three category expenses grouped by category where user's transaction type is expense; (4) top expense account grouped by account type/id and name, user-scoped; (5) sum of all user's general-account current balances; (6) sum of all user's credit `credit_limit-current_outstanding`. All account totals include archived accounts because dashboard queries do not filter `is_archived`. No date window is applied. The result `remainingFunds` adds cash balance plus *available credit*, so it is not net worth or cash available. Category totals and account expense totals include credit-card purchases as expenses. `recentTransactions` is capped at five.

Response example (field names reflect actual service):

```json
{
  "userFirstName": "Asha",
  "remainingFunds": 10500,
  "recentTransactions": [{"id": 21,"transaction_type":"expense","amount":120,"description":"Lunch","transaction_datetime":"2026-11-01T12:00:00.000Z","category_name":"Food","account_name":"Everyday"}],
  "topCategories": [{"id":1,"name":"Food","totalSpent":120}],
  "mostSpendingAccount": {"account_type":"general","account_id":7,"account_name":"Everyday","totalSpent":120}
}
```

`userFirstName` is read via `user[0]` without handling a missing user row. A stale/invalid-but-verified user id (e.g. after deletion before token expiry) can make this throw; service error is then generic 500. Dashboard account/category aggregate joins rely on globally unique category ids but don't expose foreign user rows because transaction user_id is filtered.

### Analytics endpoint: `GET /api/analytics/`

`analyticsServices.getAnalytics(tokenUserId)` runs seven parameterized queries concurrently:

1. `SUM(amount)` for all user transactions with `transaction_type='income'`.
2. Same for `expense`.
3. Average of per-calendar-date sums of this user's expenses (`DATE(transaction_datetime)`); dates with zero expense are excluded, so this is average spend on active spend dates, not average over every calendar day.
4. All-history monthly grouping using `DATE_FORMAT(transaction_datetime,'%Y-%m')`, summing income and expense separately, ordered by month.
5. Expense amount totals by joined category name, grouped by category id/name and descending amount.
6. Same for income categories.
7. Daily expense sums for this user from `DATE_SUB(CURDATE(), INTERVAL 364 DAY)` through all later rows, grouped by date.

Every query is scoped on `transactions.user_id`; none has an account/category/date-range filter from caller. Category figures use category name only; global and custom categories with same name aggregate separately in SQL by ID but yield multiple same-label slices. All credit account expenses count as expense; credit account income/payment rows count as income. There is no special transfer/payment classification. Therefore card payoff recorded as an income on a credit account inflates income and savings rate, while the original purchase remains an expense. A transfer workaround recorded as income + expense would also alter both totals. `netSavings = totalIncome-totalExpense`. `savingsRate = netSavings / totalIncome * 100`, integer-rounded to two decimal percentage places via BigInt scaling; when income is zero it returns zero. Since payment income is included, the rate can be misleading. Query results are not a consistent snapshot because the queries run independently/concurrently.

Example response (example values only):

```json
{
  "overview": {"totalIncome":3000,"totalExpense":1200,"netSavings":1800,"savingsRate":60,"averageDailyExpense":100},
  "monthlyTrend": [{"month":"2026-10","income":3000,"expense":1200}],
  "expenseByCategory": [{"category":"Food","amount":600}],
  "incomeByCategory": [{"category":"Salary","amount":3000}],
  "heatmap": [{"date":"2026-11-01T00:00:00.000Z","amount":120}]
}
```

`averageDailyExpense`, monthly totals, category amounts and heatmap amounts are converted to JS Number. There is no endpoint-level date range, account, category, search, or transaction-type selection. Analytics is all-history except heatmap's rolling year.

### Frontend analytics components

All active charts use ApexCharts via `react-apexcharts`; inputs are received directly from analytics response. No chart has drill-down/filter interactions. Chart tooltip displays values and legend labels; toolbar hidden; monthly chart zoom disabled.

| Component | Display / transformation | State and behavior |
|---|---|---|
| `OverviewCards` | Five cards: total income, expense, net savings, savings rate, average daily expense; direct `overview[key]` rendering; INR symbol hard-coded. | No per-card empty/loading/error; parent handles loading/error. |
| `MonthlyTrendChart` | Smooth area series with income/expense arrays; month strings on x-axis; currency label on y-axis/tooltip. | No date controls, empty state, or drill-down. |
| `ExpensePieChart` | Donut with category names and amount series; values are not transformed. | Legend and chart tooltip; no empty-specific UI. |
| `IncomePieChart` | Same donut pattern for income categories. | Legend and chart tooltip; no empty-specific UI. |
| `ExpenseHeatmap` | `react-calendar-heatmap`, not Apex; uses rolling 365-day range and maps `{date,amount}` to `{date: YYYY-MM-DD,count: amount}`, scales CSS intensity to max value, tooltip date and amount. | Component exists but `Analytics.jsx` import and render are commented out; currently not visible. No interaction beyond title tooltip. |

`Analytics.jsx` has loading, visible error and retry states; it guards absent `analytics?.overview`. It does not guard missing individual arrays before passing to children, so malformed partial data can break chart rendering. Dashboard also shows loading, visible error/retry, and empty states for recent transactions, categories, and top account. It assumes arrays exist once parent data is set.

### Metrics, interpretation, and hard-coded behavior

Implemented metrics: total income, total expense, net savings, savings rate, active-expense-day average, all-history monthly income/expense, expense by category, income by category, rolling-day expense heatmap (API active, UI hidden); dashboard remaining funds, five recent transactions, top three expense categories, highest-expense account.

Misleading/limited semantics: no transfers; no distinction between earned income and credit repayment income; credit purchases are expenses immediately; dashboard's "Remaining Funds" includes unused credit limit; average daily expense excludes zero-spend days; `is_archived` behavior differs (accounts list/profile count excludes archived, dashboard sums them); monthly metric has no date range/account/category filters; category strings can duplicate across same-name categories; dashboard/analytics aggregate all historical records; API hard-codes current year window with DB `CURDATE()`, while client heatmap uses browser clock. INR is hard-coded in Dashboard and analytics chart/card labels despite currency fields in data model. Large transaction/chart datasets are not paginated/aggregated to a requested window. ApexCharts/chart modules are not lazy-loaded.

## 6. Frontend feature inventory

`main.jsx` wraps `App` with React StrictMode, BrowserRouter, ThemeContextProvider and MUI LocalizationProvider. `App.jsx` renders `AppRoutes`. Public routes: `/login`, `/register`. Protected nested routes: `/` dashboard, `/accounts`, `/transactions`, `/analytics`, `/profile`. `ProtectedRoute` checks only presence of localStorage token; server remains authorization boundary. No settings route/page.

| Route/page | User-facing behavior, API and state |
|---|---|
| `/login` — `pages/Login.jsx` | Username/password with frontend Zod + React Hook Form; calls `POST /auth/login`; stores JWT in localStorage and navigates `/`; backend field errors shown on inputs (unknown username message is explicit). Other failures only `console.error`; no visible generic network error. |
| `/register` — `pages/Register.jsx` | First/last name, username, email, password, confirm password; currency selector removed; client schema confirms passwords match; POST registration then sends user to login. Server field errors map to inputs; network/other error only console. Currency is omitted; backend defaults INR. |
| `/` — `protectedpages/Dashboard.jsx` | Calls dashboard API on mount; loader, error/retry and some empty states; displays remaining funds, recent transactions, top categories, top spending account. Currency/human greeting contain mojibake in checked file content; some missing-data cases guarded by page-level null check but nested arrays are trusted. |
| `/accounts` — `protectedpages/Accounts.jsx` | Calls GET accounts; create dialog offers general/credit forms. General: name/opening balance; credit: name/limit/outstanding/due day; API performs validation and assigns random palette color via backend. Account list cards. Fetch failure only `console.log`, leaving blank account view after loading. No edit/archive/delete. |
| `/transactions` — `protectedpages/Transactions.jsx` | GET list in pages of 20 with cursor, “Load more”, keeps filters on page append; account, min/max amount, start/end date filters from `TransactionFilters`; add dialog loads accounts/categories and posts; delete dialog invokes DELETE and reloads. Visible list fetch/delete errors and retry for loading list. On filter change page resets through new callback/effect. Account filter options load separately and their failure only logs. |
| `/analytics` — `protectedpages/Analytics.jsx` | Calls GET analytics; loading/error/retry; renders overview, monthly, expense/income charts; heatmap is commented out. No filters. |
| `/profile` — `protectedpages/Profile.jsx` | Placeholder text only. Backend profile read/edit/change-password APIs are not integrated in this page. |

Active APIs are under `frontend/src/api/`: Axios `axios.js`; auth/account/category/transaction/dashboard/analytics wrappers. `VITE_API_BASE_URL` configures base; request interceptor attaches token even to public auth calls if one is stored; response interceptor clears/redirects on 401 except login/register. No auth context. Logout in Sidebar clears token and navigates to login; token is otherwise valid until expiry and no server revocation exists. localStorage exposes token to same-origin script execution.

Theme: `ThemeContext.jsx` stores `theme` in localStorage and provides Material UI light/dark theme; `useThemeMode.js` is a theme hook. Tailwind pages do not consistently use dark variants, so dark mode may affect MUI elements but not all custom surfaces. Account colors are randomly selected from eight fixed hex values with Node `crypto.randomInt`; no frontend selection. Responsive layouts use Tailwind breakpoints and sidebar/layout components; exact behavior depends on CSS classes. No `React.lazy`/Suspense route splitting. Main forms are large but manageable; `TransactionForm` owns account/category loading, filtering, conversion, API submit and validation. Unused `features/*` stubs and empty auth context/useAuth files are absent in current inventory; active pages import root `pages`, `components`, and `api`.

Visible polish issues: `TransactionForm` description schema permits empty but backend requires 1–255; label says optional. Form data logs complete payload and response/error to browser console (does not contain password, but transaction details are personal financial data). Several screens log errors instead of showing state. `Accounts` fetch has no retry/empty-on-error distinction. Analytics child charts assume arrays. No client-side search. No persistent filter URL state. No code splitting; potential unnecessary chart bundle on every app visit. React StrictMode can invoke mount effects twice in development. Some source strings display mojibake (e.g. currency and emoji) in checked file text.

## 7. Security, authorization and reliability as implemented now

### Auth and middleware

Register hashes with `bcryptjs.hash(password,12)` in `authService.register`; login compares with bcryptjs and signs JWT payload `{userId}` using validated secret and configured expiry (default one day). Existing bcrypt hashes remain bcrypt-compatible. Password change also bcryptjs cost 12. Login response returns token only; profile selects no hash. Pino redaction includes authorization and password-related field paths; current error log call logs error/status/method/path, not request body. No password hash response or explicit password logging found. JWT stored in browser localStorage; logout removes it locally only; no revocation/refresh endpoint.

`app.js` middleware order: Helmet → CORS exact allowlist (requests with no Origin allowed) → JSON body parser → login/register rate limit (10 requests per IP per 15 minutes) → health route → `/api/auth`, accounts, transactions, profile, dashboard, analytics, categories mounts → shared error handler. Environment validates with Zod at startup. CORS allowlist defaults to local Vite origin; configure production frontend origin(s). Rate limiter uses default in-memory store, suitable for single process only. `express.json()` has no explicit body-size setting. Helmet is enabled with defaults.

### Route authorization audit

| Method/path | Middleware | Token-user scope / note |
|---|---|---|
| POST `/api/auth/register` | validate register | Public. |
| POST `/api/auth/login` | validate login | Public; username enumeration via distinct response. |
| GET `/health` | none | Public DB ping. |
| GET `/api/accounts` | authenticate at router | General/credit query `user_id=?`; hides archived. |
| POST `/api/accounts/general` | authenticate, body validate | Service inserts token ID; duplicate pre-check scoped to token. |
| POST `/api/accounts/credit` | authenticate, body validate | Same; service checks outstanding <= limit. |
| GET `/api/categories` | authenticate | Own rows plus globals. |
| POST `/api/categories` | authenticate, body validate | Inserts token ID. |
| POST `/api/transactions` | authenticate, body validate | Verifies account belongs to token user and locks it; category must match type and be own/global; transaction stores token user ID. |
| GET `/api/transactions` | authenticate, query validate | Main query `t.user_id=?`; optional validated filters and cursor. Joined account ids are not additionally joined by user_id, but transaction user_id is the ownership boundary. |
| DELETE `/api/transactions/:transactionId` | authenticate, positive param validate | Select and delete both scoped by transaction ID and token user; 404 otherwise. |
| GET `/api/profile` | authenticate at router | user id from token; counts scoped. |
| PATCH `/api/profile` | authenticate, body validate | update by token ID. |
| PATCH `/api/profile/change-password` | authenticate, body validate | read/update hash by token ID. |
| GET `/api/dashboard` | authenticate | Each user's records selected by token user id. |
| GET `/api/analytics` | authenticate | Each transactions aggregate filtered by token user id. |

`authorize.js` is not present in current tree. There is no role model. Authentication and ownership are handled by `authenticate` and scoped service SQL. Prior `REVIEW.md` noted separate auth controllers; now `authController` calls `authService` for both registration and login and the old login controller/service are absent.

### REVIEW.md status: findings fixed / remaining

The earlier `REVIEW.md` is stale in several places (it says there were no migrations, no .gitignore, no health endpoint, no pagination, and no frontend error/retry states). In current code these are present: migrations/reconstructed schema/seed, root `.gitignore`, DB-pinging `/health`, transaction cursor pagination, dashboard/analytics visible error/retry. Prior syntax error and placeholder field names in transaction service are fixed; transaction read/delete are user-scoped; ID parameter validation, category ownership/type validation, and locked account ownership are fixed. Credit outstanding cap is enforced in Zod and service. Money is converted through minor units for balance operations; schema hardening uses DECIMAL. Helmet, CORS allowlist, auth rate limiter, startup env validation, Pino, generic 500 response, duplicate-key 409, bcryptjs cost 12, and auth service consolidation are present.

Still open or newly visible: no backend `.env.example`; no root project README (frontend README remains Vite boilerplate); no CI/Docker/OpenAPI. Profile UI remains placeholder. Frontend has no error display on auth network failures/account fetch; transaction form logs sensitive transaction payload and errors; frontend description optional conflicts with backend required. The account reference is polymorphic with no FK/DB cross-user consistency constraint (service enforcement exists). Analytics/payment semantics, hard-coded currency, timezone inconsistency, account/dashboard archived inconsistency, cached balance drift risk, login username enumeration, in-memory limiter, and use of localStorage remain. `authorize.js` is absent. Data loss/rollback behavior of migrations on a populated DB is unknown; migration 002 will fail if existing data violates new unique/FK constraints or DECIMAL conversion requirements.

## 8. Tests and tooling

One integration file: `backend/tests/transactions.test.js`. It uses Supertest against Express app and direct service call for credit validation. It covers user A cannot read/delete B transaction, B account/category references rejected, general account expense/income balance changes and reversal on delete, credit outstanding purchase/payment inversion and reversal, outstanding above limit rejected by route and service, and cursor ordering/no duplicate rows for two pages. It creates A/B users, account/category rows, then closes the pool in `afterAll`.

Not covered: missing/invalid token, auth rate limiting, category global/type edge cases, transaction field validation broadly, concurrent writes/race/rollback, DB FK behavior, user deletion, profile routes, dashboard/analytics values, timezone boundaries, page filter combinations, malformed cursor variants, duplicate-key mapping, frontend components, or migration rollback. Test runner uses separate DB and clears app tables before execution; it creates the DB if absent and does not drop it. **No tests, app, build, or lint were run for this report**, so current pass/fail results are unknown. `npm run lint` exists but status is unknown for this report. CI, Dockerfiles/Compose, API docs, and a full setup README are absent in the current repository inventory. `frontend/README.md` is unmodified Vite starter documentation. No root orchestration script.

## 9. Gaps versus a modern budgeting app

| Capability | As-built state |
|---|---|
| Account-to-account transfers | Missing; no transfer route/model or transfer-aware analytics. |
| Monthly category budgets and thresholds | Missing. |
| Goals / savings targets | Missing. |
| Recurring transactions | Missing; no scheduler/recurrence model. |
| Rollover of unspent budget | Missing; budgets themselves absent. |
| Reconciliation / cleared status | Missing. |
| Split transactions | Missing; each transaction has one category/account/amount. |
| Payees / merchants | Missing; description is free text only. |
| Tags | Missing. |
| Attachments | Missing. |
| CSV import/export | Missing. |
| Multi-currency | Partial fields exist for user/accounts, but transactions do not snapshot currency and all dashboard/chart currency display is hard-coded INR; no conversion. |
| Net worth tracking | Missing; dashboard remaining funds combines cash and available credit rather than net worth. |
| Reports | Partial: all-history income/expense, category totals, monthly trend, savings rate and rolling expense heatmap. No caller date/account filters, cash-flow statement, net-worth trend, or budget-vs-actual. |
| Search | Missing. |
| Notifications | Missing; no notification store or delivery channel. |
| Audit log | Missing; transactions are deletable and edits are not recorded. |
| Undo | Missing; transaction deletion is hard delete. |
| Bulk actions | Missing. |
| Data export | Missing. |

## 10. Suitability for planned additions

| Addition | Files/tables likely affected | Current design constraints |
|---|---|---|
| (a) Transfers | New migration/table or transaction linkage/type; transaction routes/controller/service and validations; frontend dialog/table/analytics. | Current transaction is one account plus one category and income/expense enum. Atomic transfer needs two account locks in deterministic order, one DB transaction, and a representation that excludes transfer legs from income/expense metrics. Polymorphic account IDs have no FK. |
| (b) Idempotency keys | Migration unique `(user_id,key)` storage; transaction route/validation/service and frontend submit. | Create service currently commits transaction plus balance update atomically, a good place to store key/result. Retry must lock/check key in same DB transaction before applying balance; response replay semantics need design. |
| (c) Monthly budgets/alerts | Migration budgets (user/category/month/limit/threshold), service/routes/validation, analytics/dashboard and new frontend budget page/components. | Categories can be global or user-owned; budget ownership must ensure category is usable by same user/global. Expense totals include credit purchases. Alert rule, timezone/month boundary, rollover policy need defined. |
| (d) Notifications + Socket.IO | Notification table/migration, app server HTTP + Socket.IO wiring, auth handshake, event emission from transaction service, frontend socket client/notification UI. | Current `server.js` uses `app.listen` directly; change to explicit HTTP server. Auth only verifies HTTP bearer header; socket handshake auth and user-room isolation required. Emit only after transaction commit. |
| (e) AI assistant over user's spending | New assistant endpoint/controller/service and frontend; query/aggregation layer or constrained tool API; possibly conversation/audit storage. | Must scope every retrieval by verified token user ID and avoid exposing raw SQL/tool access. Current analytics metrics have known card-payment semantics and no date/account filters, so answers must disclose those limits or use corrected query semantics. PII/minimization and provider configuration are currently unknown. |
| (f) Rich analytics | Analytics SQL/services, query validation for date/account/category; frontend components/charts; likely indexes or summary tables after measurement. | Current analytics uses all-history independent queries and `DATE`/`DATE_FORMAT`; no filters or consistent snapshot. Cash flow requires transfer semantics; net worth requires liability/cash assets (current credit outstanding plus general balances, not available limit); recurring detection needs transaction history and merchant/payee fields. |

## 11. Top 15 technical debts or risks (ranked)

1. **Reconstructed schema is unverified against the actual MySQL DB.** Fresh migrations are defined, but existing database compatibility and migration state are unknown; review `backend/db/reconstructed_schema.sql` assumptions before applying to data.
2. **Polymorphic transaction account reference has no database FK.** Service checks ownership, but raw/manual DB changes can create orphan or mismatched account references.
3. **Analytics semantics treat credit-card payments as income.** Credit income lowers outstanding yet is counted in income/savings rate; can materially misstate metrics.
4. **Dashboard “Remaining Funds” includes unused credit.** This is available credit plus cash, not cash balance or net worth.
5. **Date/timezone policy is mixed.** Create writes UTC strings; date filters use Node local boundaries; analytics uses MySQL `CURDATE()`.
6. **Cached balances can drift from the ledger.** Dashboard trusts current balance/outstanding columns; no reconciliation/rebuild command exists.
7. **Archived account treatment is inconsistent.** Account list and profile counts hide archived, dashboard totals include them.
8. **No backend `.env.example` and incomplete setup docs.** Contributors/deployers lack documented required environment and safe test DB setup.
9. **Profile frontend is a placeholder.** Backend profile endpoints exist but user cannot access them from UI.
10. **Frontend network errors are inconsistently visible.** Login/register/account fetch can fail without visible action; several forms only log errors.
11. **Transaction form logs financial payload and error details.** Remove or redact production console logging in `TransactionForm`.
12. **Frontend and backend transaction description validation disagree.** UI says optional; server requires nonempty description, causing avoidable 400s.
13. **Login reveals whether a username exists.** Current behavior is explicit by design, but permits username enumeration.
14. **Rate limiting uses in-memory default storage.** Per-process limit resets on restart and does not coordinate across multiple backend instances.
15. **No CI, Docker deployment, OpenAPI, or full README.** Build/test/deployment behavior is not automatically checked or documented; lint result is unknown because it was not run here.

---

## Assumptions repeated for handoff

There was no original `schema.sql` or live DB inspection. All schema specifics in this report describe checked-in Knex migration output for a fresh MySQL database, while the reconstructed baseline choices (MySQL 8/InnoDB, unsigned IDs, `utf8mb4_unicode_ci`, inferred lengths/nullability/defaults/enums, polymorphic account ID, and initial FLOAT types) are assumptions documented in `backend/db/reconstructed_schema.sql`. The hardening migration converts money to DECIMAL and adds the listed constraints/indexes. Seed category names are proposed defaults embedded by the seed. Whether the existing database matches these decisions or migrations have run is unknown.
