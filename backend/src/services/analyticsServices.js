const pool = require("../config/db");
const { toMinorUnits, fromMinorUnits } = require("../utils/money");

const getAnalytics = async (tokenUserId) => {

    const [
        [[totalIncome]],
        [[totalExpense]],
        [[averageDailyExpense]],
        [monthlyTrend],
        [expenseByCategory],
        [incomeByCategory],
        [heatmap],
    ] = await Promise.all([

        pool.query(
            `SELECT COALESCE(SUM(amount),0) AS totalIncome
             FROM transactions
             WHERE user_id = ?
             AND transaction_type = 'income'`,
            [tokenUserId]
        ),

        pool.query(
            `SELECT COALESCE(SUM(amount),0) AS totalExpense
             FROM transactions
             WHERE user_id = ?
             AND transaction_type = 'expense'`,
            [tokenUserId]
        ),

        pool.query(
            `SELECT
                COALESCE(AVG(dailyExpense),0) AS averageDailyExpense
             FROM
             (
                 SELECT
                     DATE(transaction_datetime) AS transactionDate,
                     SUM(amount) AS dailyExpense
                 FROM transactions
                 WHERE user_id = ?
                 AND transaction_type = 'expense'
                 GROUP BY DATE(transaction_datetime)
             ) AS dailyExpenses`,
            [tokenUserId]
        ),

        pool.query(
            `SELECT
                DATE_FORMAT(transaction_datetime,'%Y-%m') AS month,
                SUM(
                    CASE
                        WHEN transaction_type='income'
                        THEN amount
                        ELSE 0
                    END
                ) AS income,
                SUM(
                    CASE
                        WHEN transaction_type='expense'
                        THEN amount
                        ELSE 0
                    END
                ) AS expense
             FROM transactions
             WHERE user_id=?
             GROUP BY DATE_FORMAT(transaction_datetime,'%Y-%m')
             ORDER BY month`,
            [tokenUserId]
        ),
        pool.query(
        `SELECT
            c.name AS category,
            SUM(t.amount) AS amount
         FROM transactions t
         JOIN categories c
         ON t.category_id = c.id
         WHERE t.user_id = ?
         AND t.transaction_type = 'expense'
         GROUP BY c.id, c.name
         ORDER BY amount DESC`,
        [tokenUserId]
    ),

    pool.query(
        `SELECT
            c.name AS category,
            SUM(t.amount) AS amount
         FROM transactions t
         JOIN categories c
         ON t.category_id = c.id
         WHERE t.user_id = ?
         AND t.transaction_type = 'income'
         GROUP BY c.id, c.name
         ORDER BY amount DESC`,
        [tokenUserId]
    ),

    pool.query(
    `SELECT
    DATE(transaction_datetime) AS date,
    SUM(amount) AS amount
        FROM transactions
        WHERE user_id = ?
        AND transaction_type = 'expense'
        AND transaction_datetime >= DATE_SUB(CURDATE(), INTERVAL 364 DAY)
        GROUP BY DATE(transaction_datetime)
        ORDER BY date;`,
    [tokenUserId]
    ),

    ]);

    const totalIncomeMinor = toMinorUnits(totalIncome.totalIncome);
    const totalExpenseMinor = toMinorUnits(totalExpense.totalExpense);
    const netSavingsMinor = totalIncomeMinor - totalExpenseMinor;
    const netSavings = Number(fromMinorUnits(netSavingsMinor));
    const savingsRate = totalIncomeMinor === 0
        ? 0
        : Number((BigInt(netSavingsMinor) * 10000n / BigInt(totalIncomeMinor))) / 100;

    return {
        overview: {
            totalIncome: Number(fromMinorUnits(totalIncomeMinor)),
            totalExpense: Number(fromMinorUnits(totalExpenseMinor)),
            netSavings,
            savingsRate,
            averageDailyExpense: Number(averageDailyExpense.averageDailyExpense)
        },

        monthlyTrend: monthlyTrend.map(item => ({
            month: item.month,
            income: Number(item.income),
            expense: Number(item.expense)
        })),

        expenseByCategory: expenseByCategory.map(item => ({
        category: item.category,
        amount: Number(item.amount)
        })),

        incomeByCategory: incomeByCategory.map(item => ({
        category: item.category,
        amount: Number(item.amount)
    })),

    heatmap: heatmap.map(item => ({
    date: item.date,
    amount: Number(item.amount)
    })),


    };
};

module.exports = {
    getAnalytics
};
