const pool = require("../config/db");

const createCreditAccount = async (
    name,
    creditLimit,
    currentOutstanding,
    dueDay,
    color,
    userId
) => {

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
            creditLimit,
            currentOutstanding,
            currentOutstanding,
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
            credit_limit,
            current_outstanding,
            due_day,
            currency,
            color
        FROM credit_accounts
        WHERE user_id = ?
        AND is_archived = 0
        ORDER BY created_at DESC
        `,
        [userId]
    );

    return accounts;
};

module.exports = {
    createCreditAccount,
    getCreditAccounts
};