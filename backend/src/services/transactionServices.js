const pool = require("../config/db");
const { toMinorUnits, fromMinorUnits } = require("../utils/money");

const notFound = (message) => {
    const error = new Error(message);
    error.status = 404;
    return error;
};

const invalidAmount = (message, field = "amount") => {
    const error = new Error(message);
    error.status = 400;
    error.field = field;
    return error;
};

const lockOwnedAccount = async (con, userId, accountType, accountId) => {
    const table = accountType === "general" ? "general_accounts" : "credit_accounts";
    const columns = accountType === "general"
        ? "current_balance"
        : "current_outstanding, credit_limit";
    const [rows] = await con.query(
        `SELECT ${columns} FROM ${table} WHERE id = ? AND user_id = ? FOR UPDATE`,
        [accountId, userId]
    );
    if (rows.length === 0) throw notFound("Account not found");
    return rows[0];
};

const assertCategory = async (con, userId, categoryId, transactionType) => {
    const [rows] = await con.query(
        `SELECT id FROM categories
         WHERE id = ? AND type = ? AND (user_id = ? OR user_id IS NULL)
         FOR UPDATE`,
        [categoryId, transactionType, userId]
    );
    if (rows.length === 0) throw notFound("Category not found");
};

const createTransaction = async (data, tokenUserId) => {
    const {
        accountType, accountId, transactionType, categoryId,
        amount, description, transactionDateTime
    } = data;
    const amountMinor = toMinorUnits(amount);
    const mysqlDateTime = new Date(transactionDateTime)
        .toISOString().slice(0, 19).replace("T", " ");
    const con = await pool.getConnection();
    try {
        await con.beginTransaction();
        const account = await lockOwnedAccount(con, tokenUserId, accountType, accountId);
        await assertCategory(con, tokenUserId, categoryId, transactionType);

        if (accountType === "general") {
            const balanceMinor = toMinorUnits(account.current_balance);
            if (transactionType === "expense" && amountMinor > balanceMinor) {
                throw invalidAmount("Expenses cannot exceed the account balance");
            }
            await con.query(
                `INSERT INTO transactions
                 (account_type, account_id, transaction_type, category_id, amount, description, user_id, transaction_datetime)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [accountType, accountId, transactionType, categoryId, fromMinorUnits(amountMinor), description, tokenUserId, mysqlDateTime]
            );
            const operator = transactionType === "income" ? "+" : "-";
            await con.query(
                `UPDATE general_accounts SET current_balance = current_balance ${operator} ? WHERE id = ? AND user_id = ?`,
                [fromMinorUnits(amountMinor), accountId, tokenUserId]
            );
        } else {
            const outstandingMinor = toMinorUnits(account.current_outstanding);
            const limitMinor = toMinorUnits(account.credit_limit);
            const nextMinor = transactionType === "expense"
                ? outstandingMinor + amountMinor
                : outstandingMinor - amountMinor;
            if (transactionType === "expense" && nextMinor > limitMinor) {
                throw invalidAmount("Transaction exceeds available credit limit");
            }
            if (transactionType === "income" && nextMinor < 0) {
                throw invalidAmount("Payment cannot exceed current outstanding balance");
            }
            await con.query(
                `INSERT INTO transactions
                 (account_type, account_id, transaction_type, category_id, amount, description, user_id, transaction_datetime)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [accountType, accountId, transactionType, categoryId, fromMinorUnits(amountMinor), description, tokenUserId, mysqlDateTime]
            );
            const operator = transactionType === "expense" ? "+" : "-";
            await con.query(
                `UPDATE credit_accounts SET current_outstanding = current_outstanding ${operator} ? WHERE id = ? AND user_id = ?`,
                [fromMinorUnits(amountMinor), accountId, tokenUserId]
            );
        }
        await con.commit();
    } catch (error) {
        await con.rollback();
        throw error;
    } finally {
        con.release();
    }
};

const deleteTransaction = async (transactionId, tokenUserId) => {
    const con = await pool.getConnection();
    try {
        await con.beginTransaction();
        const [transactions] = await con.query(
            `SELECT account_type, account_id, amount, transaction_type
             FROM transactions WHERE id = ? AND user_id = ? FOR UPDATE`,
            [transactionId, tokenUserId]
        );
        if (transactions.length === 0) throw notFound("Transaction not found");
        const transaction = transactions[0];
        const { account_type: accountType, account_id: accountId, transaction_type: type } = transaction;
        const amountMinor = toMinorUnits(transaction.amount);
        const account = await lockOwnedAccount(con, tokenUserId, accountType, accountId);

        if (accountType === "general") {
            const balanceMinor = toMinorUnits(account.current_balance);
            if (type === "income" && balanceMinor < amountMinor) {
                throw invalidAmount("This transaction cannot be deleted because its amount exceeds the account balance");
            }
            const operator = type === "income" ? "-" : "+";
            await con.query(
                `UPDATE general_accounts SET current_balance = current_balance ${operator} ? WHERE id = ? AND user_id = ?`,
                [fromMinorUnits(amountMinor), accountId, tokenUserId]
            );
        } else {
            const outstandingMinor = toMinorUnits(account.current_outstanding);
            const limitMinor = toMinorUnits(account.credit_limit);
            if (type === "income" && outstandingMinor + amountMinor > limitMinor) {
                throw invalidAmount("This payment cannot be restored because it would exceed the credit limit");
            }
            if (type === "expense" && outstandingMinor < amountMinor) {
                throw invalidAmount("This transaction cannot be deleted because it would make the outstanding balance negative");
            }
            const operator = type === "income" ? "+" : "-";
            await con.query(
                `UPDATE credit_accounts SET current_outstanding = current_outstanding ${operator} ? WHERE id = ? AND user_id = ?`,
                [fromMinorUnits(amountMinor), accountId, tokenUserId]
            );
        }

        await con.query(
            "DELETE FROM transactions WHERE id = ? AND user_id = ?",
            [transactionId, tokenUserId]
        );
        await con.commit();
    } catch (error) {
        await con.rollback();
        throw error;
    } finally {
        con.release();
    }
};

const getTransactions = async (tokenUserId, filters) => {
    const { minAmt, maxAmt, startDate, endDate, accountId, accountType, limit = 20, cursor } = filters;
    let command = `
        SELECT t.id, t.transaction_type AS transactionType, t.amount,
               t.description, t.transaction_datetime AS transactionDateTime,
               DATE_FORMAT(t.transaction_datetime, '%Y-%m-%d %H:%i:%s.%f') AS _cursorDate,
               t.account_type AS accountType, t.account_id AS accountId,
               c.name AS categoryName, c.type AS categoryType,
               CASE WHEN t.account_type = 'general' THEN ga.name
                    WHEN t.account_type = 'credit' THEN ca.name END AS accountName
        FROM transactions t
        LEFT JOIN categories c ON c.id = t.category_id
        LEFT JOIN general_accounts ga ON t.account_type = 'general' AND ga.id = t.account_id
        LEFT JOIN credit_accounts ca ON t.account_type = 'credit' AND ca.id = t.account_id
        WHERE t.user_id = ?`;
    const params = [tokenUserId];

    if (minAmt !== undefined) { command += " AND t.amount >= ?"; params.push(minAmt); }
    if (maxAmt !== undefined) { command += " AND t.amount <= ?"; params.push(maxAmt); }
    if (startDate !== undefined) {
        const start = new Date(startDate); start.setHours(0, 0, 0, 0);
        command += " AND t.transaction_datetime >= ?"; params.push(start);
    }
    if (endDate !== undefined) {
        const end = new Date(endDate); end.setHours(23, 59, 59, 999);
        command += " AND t.transaction_datetime <= ?"; params.push(end);
    }
    if (accountId !== undefined && accountType !== undefined) {
        command += " AND t.account_type = ? AND t.account_id = ?";
        params.push(accountType, accountId);
    }
    if (cursor) {
        let decoded;
        try { decoded = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")); }
        catch { throw invalidAmount("Invalid pagination cursor", "cursor"); }
        if (!Number.isSafeInteger(decoded.id) || typeof decoded.date !== "string" || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{6}$/.test(decoded.date)) {
            throw invalidAmount("Invalid pagination cursor", "cursor");
        }
        command += " AND (t.transaction_datetime < ? OR (t.transaction_datetime = ? AND t.id < ?))";
        params.push(decoded.date, decoded.date, decoded.id);
    }
    command += " ORDER BY t.transaction_datetime DESC, t.id DESC LIMIT ?";
    params.push(limit + 1);
    const [rows] = await pool.query(command, params);
    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;
    const last = page[page.length - 1];
    const nextCursor = hasMore && last
        ? Buffer.from(JSON.stringify({ date: last._cursorDate, id: last.id })).toString("base64url")
        : null;
    const transactions = page.map(({ _cursorDate, ...transaction }) => ({
        ...transaction,
        amount: Number(transaction.amount)
    }));
    return { transactions, nextCursor };
};

module.exports = { createTransaction, deleteTransaction, getTransactions };
