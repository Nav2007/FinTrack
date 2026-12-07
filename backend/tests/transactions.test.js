const { beforeAll, afterAll, describe, expect, it } = require("vitest");
const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/config/db");
const creditAccountService = require("../src/services/creditAccountServices");

const suffix = `${Date.now()}`;
let userA;
let userB;
let accountA;
let accountB;
let creditA;
let expenseA;
let expenseB;
let incomeA;
let userBTransactionId;

const auth = async (username) => {
    const password = "FinTrackPass1";
    const registration = await request(app).post("/api/auth/register").send({
        firstName: "Test", lastName: "User", username, email: `${username}@example.test`,
        password
    });
    expect(registration.status).toBe(201);
    const login = await request(app).post("/api/auth/login").send({ username, password });
    expect(login.status).toBe(200);
    return { token: login.body.token };
};

const requestAs = (user, method, path) => request(app)[method](path).set("Authorization", `Bearer ${user.token}`);
const createCategory = async (user, name, type) => {
    const response = await requestAs(user, "post", "/api/categories").send({ name, type });
    expect(response.status).toBe(201);
    return response.body.category.id;
};
const createGeneralAccount = async (user, name, openingBalance) => {
    const response = await requestAs(user, "post", "/api/accounts/general").send({ name, openingBalance });
    expect(response.status).toBe(201);
    const accounts = await requestAs(user, "get", "/api/accounts");
    return accounts.body.accounts.find(account => account.name === name && account.type === "general");
};
const transaction = (accountType, accountId, categoryId, transactionType, amount) => ({
    accountType, accountId, categoryId, transactionType, amount,
    description: "Integration test transaction",
    transactionDateTime: new Date(Date.now() - 60_000).toISOString()
});
const accountBalance = async (user, name, type, field) => {
    const response = await requestAs(user, "get", "/api/accounts");
    expect(response.status).toBe(200);
    const found = response.body.accounts.find(account => account.name === name && account.type === type);
    return Number(found[field]);
};

beforeAll(async () => {
    userA = await auth(`usera_${suffix}`);
    userB = await auth(`userb_${suffix}`);
    accountA = await createGeneralAccount(userA, `General A ${suffix}`, 300);
    accountB = await createGeneralAccount(userB, `General B ${suffix}`, 200);
    expenseA = await createCategory(userA, `Expense A ${suffix}`, "expense");
    expenseB = await createCategory(userB, `Expense B ${suffix}`, "expense");
    incomeA = await createCategory(userA, `Income A ${suffix}`, "income");

    const creditResponse = await requestAs(userA, "post", "/api/accounts/credit").send({
        name: `Credit A ${suffix}`, creditLimit: 500, currentOutstanding: 100, dueDay: 10
    });
    expect(creditResponse.status).toBe(201);
    const accounts = await requestAs(userA, "get", "/api/accounts");
    creditA = accounts.body.accounts.find(account => account.name === `Credit A ${suffix}`);

    const foreignTransaction = await requestAs(userB, "post", "/api/transactions").send(
        transaction("general", accountB.id, expenseB, "expense", 10)
    );
    expect(foreignTransaction.status).toBe(201);
    const transactions = await requestAs(userB, "get", "/api/transactions");
    userBTransactionId = transactions.body.transactions[0].id;
});

afterAll(async () => { await pool.end(); });

describe("transaction authorization and balances", () => {
    it("does not return or delete another user's transactions", async () => {
        const read = await requestAs(userA, "get", "/api/transactions");
        expect(read.status).toBe(200);
        expect(read.body.transactions.some(row => row.id === userBTransactionId)).toBe(false);

        const remove = await requestAs(userA, "delete", `/api/transactions/${userBTransactionId}`);
        expect(remove.status).toBe(404);
        const stillThere = await requestAs(userB, "get", "/api/transactions");
        expect(stillThere.body.transactions.some(row => row.id === userBTransactionId)).toBe(true);
    });

    it("rejects another user's account and category references", async () => {
        const wrongAccount = await requestAs(userA, "post", "/api/transactions").send(
            transaction("general", accountB.id, expenseA, "expense", 1)
        );
        expect(wrongAccount.status).toBe(404);

        const wrongCategory = await requestAs(userA, "post", "/api/transactions").send(
            transaction("general", accountA.id, expenseB, "expense", 1)
        );
        expect(wrongCategory.status).toBe(404);
    });

    it("restores general-account balances after creating and deleting transactions", async () => {
        const start = await accountBalance(userA, accountA.name, "general", "currentBalance");
        const created = await requestAs(userA, "post", "/api/transactions").send(
            transaction("general", accountA.id, expenseA, "expense", 20)
        );
        expect(created.status).toBe(201);
        expect(await accountBalance(userA, accountA.name, "general", "currentBalance")).toBe(start - 20);

        const rows = await requestAs(userA, "get", "/api/transactions");
        const createdRow = rows.body.transactions.find(row => row.description === "Integration test transaction");
        expect(createdRow).toBeTruthy();
        const removed = await requestAs(userA, "delete", `/api/transactions/${createdRow.id}`);
        expect(removed.status).toBe(200);
        expect(await accountBalance(userA, accountA.name, "general", "currentBalance")).toBe(start);

        const income = await requestAs(userA, "post", "/api/transactions").send(
            transaction("general", accountA.id, incomeA, "income", 35)
        );
        expect(income.status).toBe(201);
        expect(await accountBalance(userA, accountA.name, "general", "currentBalance")).toBe(start + 35);
        const afterIncome = await requestAs(userA, "get", "/api/transactions");
        const incomeRow = afterIncome.body.transactions.find(row => row.accountId === accountA.id && row.transactionType === "income");
        expect((await requestAs(userA, "delete", `/api/transactions/${incomeRow.id}`)).status).toBe(200);
        expect(await accountBalance(userA, accountA.name, "general", "currentBalance")).toBe(start);
    });

    it("applies the inverted credit-account balance model on create and delete", async () => {
        const start = await accountBalance(userA, creditA.name, "credit", "currentOutstanding");
        const charge = await requestAs(userA, "post", "/api/transactions").send(
            transaction("credit", creditA.id, expenseA, "expense", 50)
        );
        expect(charge.status).toBe(201);
        expect(await accountBalance(userA, creditA.name, "credit", "currentOutstanding")).toBe(start + 50);
        let rows = await requestAs(userA, "get", "/api/transactions");
        let row = rows.body.transactions.find(item => item.accountId === creditA.id && item.transactionType === "expense");
        expect((await requestAs(userA, "delete", `/api/transactions/${row.id}`)).status).toBe(200);
        expect(await accountBalance(userA, creditA.name, "credit", "currentOutstanding")).toBe(start);

        const payment = await requestAs(userA, "post", "/api/transactions").send(
            transaction("credit", creditA.id, incomeA, "income", 25)
        );
        expect(payment.status).toBe(201);
        expect(await accountBalance(userA, creditA.name, "credit", "currentOutstanding")).toBe(start - 25);
        rows = await requestAs(userA, "get", "/api/transactions");
        row = rows.body.transactions.find(item => item.accountId === creditA.id && item.transactionType === "income");
        expect((await requestAs(userA, "delete", `/api/transactions/${row.id}`)).status).toBe(200);
        expect(await accountBalance(userA, creditA.name, "credit", "currentOutstanding")).toBe(start);
    });

    it("rejects opening outstanding above the credit limit in validation and service", async () => {
        const response = await requestAs(userA, "post", "/api/accounts/credit").send({
            name: `Invalid credit ${suffix}`, creditLimit: 50, currentOutstanding: 51, dueDay: 10
        });
        expect(response.status).toBe(400);
        await expect(creditAccountService.createCreditAccount(
            "Invalid service account", 50, 51, 10, 1
        )).rejects.toMatchObject({ status: 400, field: "currentOutstanding" });
    });

    it("paginates by transaction time and ID without duplicates", async () => {
        const first = await requestAs(userA, "post", "/api/transactions").send(
            transaction("general", accountA.id, expenseA, "expense", 1)
        );
        const second = await requestAs(userA, "post", "/api/transactions").send(
            transaction("general", accountA.id, expenseA, "expense", 2)
        );
        expect(first.status).toBe(201);
        expect(second.status).toBe(201);

        const page1 = await requestAs(userA, "get", "/api/transactions?limit=1");
        expect(page1.status).toBe(200);
        expect(page1.body.transactions).toHaveLength(1);
        expect(page1.body.nextCursor).toEqual(expect.any(String));
        const page2 = await requestAs(userA, "get", `/api/transactions?limit=1&cursor=${encodeURIComponent(page1.body.nextCursor)}`);
        expect(page2.status).toBe(200);
        expect(page2.body.transactions).toHaveLength(1);
        expect(page2.body.transactions[0].id).not.toBe(page1.body.transactions[0].id);

        for (const row of [...page1.body.transactions, ...page2.body.transactions]) {
            await requestAs(userA, "delete", `/api/transactions/${row.id}`);
        }
    });
});
