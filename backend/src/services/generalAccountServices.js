const pool = require("../config/db");
const { toMinorUnits, fromMinorUnits } = require("../utils/money");
const { randomAccountColor } = require("../utils/accountColor");

const createGeneralAccount = async (
    name,
    openingBalance,
    userId
) => {
    const openingBalanceAmount = fromMinorUnits(toMinorUnits(openingBalance));
    const color = randomAccountColor();

    const [existingAccount] = await pool.query(
        `SELECT id
         FROM general_accounts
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
        INSERT INTO general_accounts
        (
            user_id,
            name,
            opening_balance,
            current_balance,
            color
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
            userId,
            name,
            openingBalanceAmount,
            openingBalanceAmount,
            color
        ]
    );
};

const getGeneralAccounts = async (userId) => {

    const [accounts] = await pool.query(
        `
        SELECT
            id,
            name,
            current_balance AS currentBalance,
            currency,
            color
        FROM general_accounts
        WHERE user_id = ?
        AND is_archived = 0
        ORDER BY created_at DESC
        `,
        [userId]
    );

    return accounts.map(account => ({
        ...account,
        currentBalance: Number(account.currentBalance)
    }));
};

module.exports = {
    createGeneralAccount,
    getGeneralAccounts
};
