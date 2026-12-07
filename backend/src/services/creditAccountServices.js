const pool = require("../config/db");
const { toMinorUnits, fromMinorUnits } = require("../utils/money");
const { randomAccountColor } = require("../utils/accountColor");

const createCreditAccount = async (
    name,
    creditLimit,
    currentOutstanding,
    dueDay,
    userId
) => {
    const color = randomAccountColor();

    const creditLimitMinor = toMinorUnits(creditLimit);
    const currentOutstandingMinor = toMinorUnits(currentOutstanding);
    if (currentOutstandingMinor > creditLimitMinor) {
        const error = new Error("Outstanding cannot exceed the credit limit");
        error.status = 400;
        error.field = "currentOutstanding";
        throw error;
    }
    const creditLimitAmount = fromMinorUnits(creditLimitMinor);
    const currentOutstandingAmount = fromMinorUnits(currentOutstandingMinor);

    const [existingAccount] = await pool.query(
        `SELECT id
         FROM credit_accounts
         WHERE user_id = ?
         AND name = ?`,
        [userId, name]
    );

    if (existingAccount.length > 0) {
        const error = new Error("This account already exists.");
        error.status = 400;
        error.field = "name";
        throw error;
    }

    await pool.query(
        `
        INSERT INTO credit_accounts
        (
            user_id,
            name,
            credit_limit,
            opening_outstanding,
            current_outstanding,
            due_day,
            color
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
            userId,
            name,
            creditLimitAmount,
            currentOutstandingAmount,
            currentOutstandingAmount,
            dueDay,
            color
        ]
    );
};

const getCreditAccounts = async (userId) => {

    const [accounts] = await pool.query(
        `
        SELECT
            id,
            name,
            credit_limit AS creditLimit,
            current_outstanding AS currentOutstanding,
            due_day AS dueDay,
            currency,
            color
        FROM credit_accounts
        WHERE user_id = ?
        AND is_archived = 0
        ORDER BY created_at DESC
        `,
        [userId]
    );

    return accounts.map(account => ({
        ...account,
        creditLimit: Number(account.creditLimit),
        currentOutstanding: Number(account.currentOutstanding)
    }));
};

module.exports = {
    createCreditAccount,
    getCreditAccounts
};
