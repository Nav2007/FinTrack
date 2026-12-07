# FinTrack code review

Static review only; the app, build, lint, and tests were not run. No schema or migration file was found, so database column types, constraints, indexes, and delete actions are unknown.

## 1. Project summary

- Backend entry point: backend/server.js. It creates Express, installs cors() then express.json(), mounts auth, accounts, transactions, profile, dashboard, analytics, and categories under /api, then installs errorHandler and listens on PORT (default 5000).
- Frontend entry: frontend/index.html → src/main.jsx → App.jsx → routes/AppRoutes.jsx.
- Environment variables read: PORT, DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET_KEY. Frontend API URL is hard-coded to http://localhost:5000/api in frontend/src/api/axios.js:3-5.
- Auth: authRoutes validates register/login. authController.register hashes password using bcryptjs cost 10 and inserts user. loginController delegates to loginServices, which checks username/password and signs a JWT with userId and five-day expiry. authenticate verifies Bearer JWT using JWT_SECRET_KEY, sets req.user. Protected controllers pass req.user.userId to services. Frontend stores token in localStorage and axios adds it to requests.

## 2. Authorization and data isolation (highest priority)

authenticate verifies the JWT and supplies req.user. Controllers consistently source user ID from req.user.userId; none of the reviewed protected services accepts identity from body/query/params. authorize.js is empty and unused. The local authorize helper in transactionServices is an account ownership check, not a role middleware.

| Method and path | Middleware | User scoping |
|---|---|---|
| POST /api/auth/register | validate(registerSchema) | Public registration; no owner required. |
| POST /api/auth/login | validate(loginSchema) | Public login. |
| GET /api/accounts/ | router authenticate | Lists general and credit accounts with user_id = token ID. |
| POST /api/accounts/general | router authenticate, validate(generalAccountSchema) | Inserts token user ID; duplicate check scoped to user. |
| POST /api/accounts/credit | router authenticate, validate(creditAccountSchema) | Inserts token user ID; duplicate check scoped to user. |
| POST /api/transactions/ | authenticate, validate(transactionSchema) | Inserts token user ID; account ownership checked, category ownership is not. |
| GET /api/transactions/ | authenticate, validateQuery(filterSchema) | WHERE t.user_id = token ID, then parameterized optional filters. |
| DELETE /api/transactions/:transactionId | authenticate only | Initial SELECT and final DELETE use ID only. Indirect account ownership currently blocks the ordinary cross-user path, but this is fragile. Scope both transaction queries by ID and user_id; return 404 for non-owned rows and validate positive integer param. |
| GET /api/profile/ | router authenticate | User read by users.id = token ID; counts by user_id. |
| PATCH /api/profile/ | router authenticate, validate(profileSchema) | Update users by token ID. |
| PATCH /api/profile/change-password | router authenticate, validate(changePasswordSchema) | Read/update password by token ID. |
| GET /api/dashboard/ | authenticate | Dashboard queries filter by token user ID. |
| GET /api/analytics/ | authenticate | Analytics aggregates filter by token user ID. |
| POST /api/categories/ | authenticate, validate(categoryValidationSchema) | Inserts token user ID. |
| GET /api/categories/ | authenticate | Lists own and global (user_id IS NULL) categories. |

Findings:

- High: transactionServices.createTransaction accepts categoryId and inserts it without verifying the category exists, matches transaction type, and belongs to token user or is global. Validate those conditions in the transaction flow before inserting. A user can otherwise reference another user’s category ID and expose its label through joins.
- transactionServices.deleteTransaction selects transaction at line 127 and deletes it at lines 150, 155, and 198 by bare ID. Add user_id = token ID to every transaction read/delete; do not depend on related account ownership.
- transactionServices.authorize (lines 3-40) checks account existence/owner through separate pool queries before the transaction starts. Move ownership into same-connection SELECT ... WHERE id = ? AND user_id = ? FOR UPDATE, and use the locked row in subsequent updates.
- No account-by-ID or category-by-ID CRUD routes exist. Profile has no client-supplied profile ID.
- authorize.js is empty and unused; remove it or implement a real policy. Ownership checks belong in scoped service queries.
- Auth code is split inconsistently: authController handles registration SQL/hash directly while loginController delegates to loginServices. Move registration logic into an auth service and keep controller request/response work thin.

## 3. Authentication basics

- Passwords use bcryptjs cost 10 in authController.register and profileServices.changePassword. Login/password change compare hashes. Hash is not selected in profile response; login returns token only. No explicit password/hash logging found.
- JWT expires in five days. JWT_SECRET_KEY has no startup validation. Fail fast if missing and document it in an env example.
- Token is in localStorage (pages/Login.jsx:31); logout only removes it client-side (Sidebar.jsx:40-43). JWT remains valid until expiry. localStorage is exposed to script execution if XSS occurs; HttpOnly secure cookies are an optional stronger deployment choice.
- Helmet missing. CORS uses unrestricted default cors() in server.js. Add deployment origin allowlist.
- No login/register rate limiting; add a modest IP-based limiter.
- No environment validation. errorHandler logs error and returns err.message, which may expose SQL/schema details. Return generic 500 to clients and retain expected validation errors. Registration catches errors locally and bypasses shared handler.

## 4. Database and data integrity

- No SQL schema/migration found; exact column types, foreign keys, ON DELETE rules, unique constraints, and indexes are unknown. Add versioned schema migrations. Use DECIMAL(p,2) for money, user foreign keys, unique username/email and per-user account/category names, and indexes matching filters.
- Transaction create uses begin/commit/rollback and account FOR UPDATE locks (transactionServices.js:47-119); deletion similarly wraps balance reconciliation/deletion in a transaction (122-209). Ownership check is outside transaction and category check missing. Scope and lock account inside same connection.
- Definite parse error: transactionServices.js:193 has err.field-... instead of assignment. This invalid JavaScript prevents loading this module/server routes. Fix before deploy.
- Credit account opening validation permits currentOutstanding above creditLimit. Enforce currentOutstanding <= creditLimit in Zod and service. Money comparisons convert DECIMAL values to Number, risking cent rounding; use integer cents or decimal arithmetic.
- No transfer feature exists. Transaction delete is hard delete; accounts are filtered by is_archived = 0, but archive handling/schema are unknown.
- No obvious row-by-row N+1 loop. Dashboard/profile/analytics have a fixed number of queries. No SELECT * found.
- Transactions are unpaginated and can load entire user history. Add limit/cursor and stable ordering.
- All observed SQL values are parameterized. getTransactions dynamically appends fixed SQL fragments based on validated filters; values remain placeholders. No user-value interpolation into SQL found.
- Date conversion uses local-time boundaries for filters and UTC conversion on writes; define a consistent timezone policy.

## 5. Backend code quality

- Fix syntax error transactionServices.js:193.
- Registration controller does DB duplicate checks, SQL, and hashing; extract into service. Duplicate pre-checks race; enforce unique constraints and map duplicate-key errors.
- Transaction error field names are placeholder text in transactionServices.js (11,18,29,36,64,105,146,160,173,184,193), so frontend field mapping cannot work. Use actual field names or omit field.
- Missing validation: transaction delete path param; credit outstanding ≤ limit; registration currency format; account color format. profilePhoto has no length/URL constraints. Validate supported currencies server-side.
- backend/package.json includes bcrypt and bcryptjs; code imports bcryptjs only. Remove unused bcrypt dependency after confirming.
- No tests/specs or test script found. Add isolation, money arithmetic, rollback, and validation tests.

## 6. Frontend review

- Active routes in routes/AppRoutes.jsx import pages/Login.jsx, pages/Register.jsx and pages/protectedpages/{Dashboard,Accounts,Transactions,Analytics,Profile}. Those pages use root src/api and src/components.
- Feature-based pages/APIs are unused by active route imports. features/auth, accounts, transactions, analytics, profile, dashboard, categories, settings contain empty/parallel stubs. In particular active Accounts is pages/protectedpages/Accounts and root components/accounts; features/accounts versions are not imported. Root src/api is active; feature api.js files are empty. These appear safe to delete after confirming no external tooling references them.
- AuthContext.jsx and useAuth.js are empty. ProtectedRoute only checks token presence; API server remains the real security boundary.
- Axios attaches Bearer token and clears/redirects on 401. Hard-coded localhost API URL prevents hosted deployment; use VITE_API_BASE_URL. Public login/register errors also pass through global 401 handling.
- Several pages only console.log errors. Analytics dereferences analytics after failed fetch and can crash; dashboard assumes response data exists. Add visible error/retry states. Profile page is a placeholder although API exists.
- Dashboard hard-codes INR symbol despite account currency setting. Source contains mojibake currency symbols/emoji; normalize UTF-8 and verify rendered glyphs.
- Dashboard.jsx combines fetching and multiple panels; split as features grow. Analytics/chart dependencies are large and not code-split; lazy-load analytics route. Transaction page has no pagination. No app/lint run, so React warnings are unknown.

## 7. Production readiness checklist

| Item | Status | Evidence |
|---|---|---|
| README | Partial | Only frontend README; Vite starter content, no project/backend setup. |
| .env.example | Missing | Not found. |
| .gitignore | Missing | Not found in project inventory; ignore node_modules, env files, build output, logs. |
| Dockerfiles | Missing | None found. |
| docker-compose | Missing | None found. |
| Health endpoint | Missing | No health route. |
| DB migrations | Missing | No schema or migration files. |
| Tests | Missing | No specs or test script. |
| CI | Missing | No workflow files. |
| Logging | Partial | console.log/error only; no structured logging. |
| API docs | Missing | No OpenAPI/Swagger. |
| Pagination | Missing | Transaction list unbounded. |
| Deployment CORS | Missing | Default unrestricted cors(). |
| API base URL env | Missing | Frontend hard-codes localhost. |
| Build scripts | Partial | Frontend has build/lint/preview; backend start/dev; no root orchestration. |
| Clean backend startup | Missing until fixed | Syntax error in transactionServices.js:193. |

## 8. Prioritized action list

Effort: S < 30 min, M < 2 hours, L > 2 hours. Sorted for deployable/resume-worthy within one day.

### MUST FIX

1. Fix transactionServices.js:193 parse error; verify module loads. **S**
2. Scope transaction delete SELECT and DELETE by transaction ID plus token user_id; validate ID. **S**
3. Verify category ownership/global status and type on transaction creation. **M**
4. Put account ownership checks inside locked transaction queries. **M**
5. Bound opening outstanding and use exact money arithmetic. **M**
6. Add schema migrations with DECIMAL, FKs, uniqueness, indexes and explicit delete policy. **L**

### SHOULD DO

1. Environment-based frontend API URL and deployment CORS allowlist. **S**
2. Add env validation and .env.example. **S**
3. Add README, .gitignore, health endpoint, Helmet, production-safe errors, login/register rate limit. **M**
4. Add transaction pagination plus supporting indexes. **M**
5. Add visible frontend error states, guard analytics/dashboard failure, implement or hide Profile. **M**
6. Add isolation/arithmetic/rollback tests and CI. **M-L**
7. Fix currency display/encoding and define timezone policy. **S-M**

### NICE TO HAVE

1. Consolidate or remove unused feature stubs after reference check. **S-M**
2. Add OpenAPI docs. **M**
3. Add structured request/error logging. **M**
4. Lazy-load analytics charts and consider transaction virtualization. **M**

## 9. Feature suggestions

1. **Atomic account-to-account transfers:** POST /api/transfers; validate both token-owned accounts, lock in deterministic order, debit/credit and persist linked transaction rows in one DB transaction. Change migrations, transfer route/controller/service, transaction UI and analytics semantics. **L**.
2. **Budgets with alerts:** budgets table keyed by user/category/period with DECIMAL limit; authenticated CRUD, aggregate spend and dashboard progress/alerts. Change migrations, budget service/routes/controllers, Zod validation and frontend budget feature. **M-L**.
3. **Recurring transactions:** recurrence definitions table and scheduled worker that creates due transactions idempotently while updating balance transactionally. Change migrations, transaction service, worker config and UI. **L**.
4. **CSV import/export:** export only caller-owned transactions; validate/import preview with category/account mapping and duplicate checks. Change transaction APIs/services, parser/upload, migrations if import history tracked, and frontend. **M**.
5. **Idempotency keys:** unique per-user request key stored atomically with transaction and balance mutation; return previous result for retries to prevent double posting. Change transaction route/service/validation, migration and add-transaction dialog. **M**.

---

Review was static only; application, build, lint, and tests were not run.
