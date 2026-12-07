const pool=require("../config/db")
const { toMinorUnits, fromMinorUnits } = require("../utils/money");

const dashboard=async(tokenUserId)=>{
    const [user]=await pool.query("SELECT first_name from users WHERE id= ?",[tokenUserId])
    const userFirstName=user[0].first_name
   
    const [RecentTransactions]=await pool.query(`SELECT t.id,t.transaction_type,t.amount,t.description,
    t.transaction_datetime,c.name AS category_name,
    COALESCE(ga.name, ca.name) AS account_name
    FROM transactions t
    JOIN categories c
    ON t.category_id = c.id
    LEFT JOIN general_accounts ga
    ON t.account_type = 'general'
    AND t.account_id = ga.id
    LEFT JOIN credit_accounts ca
    ON t.account_type = 'credit'
    AND t.account_id = ca.id
    WHERE t.user_id = ?
    ORDER BY t.transaction_datetime DESC
    LIMIT 5;`,[tokenUserId])
    
    const [categories]=await pool.query(`SELECT c.id,c.name,SUM(t.amount) as totalSpent
        FROM transactions t JOIN categories c ON t.category_id=c.id WHERE t.user_id= ? and t.transaction_type="expense"
        GROUP BY c.id,c.name ORDER BY totalSpent DESC LIMIT 3`,[tokenUserId])

    const [mostSpending]=await pool.query(`SELECT
                t.account_type,
                t.account_id,
                COALESCE(ga.name, ca.name) AS account_name,
                SUM(t.amount) AS totalSpent
                FROM transactions t
                LEFT JOIN general_accounts ga
                ON t.account_type = 'general'
                AND t.account_id = ga.id
                LEFT JOIN credit_accounts ca
                ON t.account_type = 'credit'
                AND t.account_id = ca.id
                WHERE t.user_id = ?
                AND t.transaction_type = 'expense'
                GROUP BY
                t.account_type,
                t.account_id,
                account_name
                ORDER BY totalSpent DESC
                LIMIT 1;`,[tokenUserId])

        const [[generalBalance]] = await pool.query(
                `SELECT COALESCE(SUM(current_balance),0) AS totalGeneralBalance FROM general_accounts
                WHERE user_id = ?`,[tokenUserId]);

        const [[creditBalance]] = await pool.query(
            `SELECT COALESCE(SUM(credit_limit-current_outstanding),0) AS totalAvailableCredit
            FROM credit_accounts
            WHERE user_id = ?`,
            [tokenUserId]
        );

        const remainingFundsMinor =
            toMinorUnits(generalBalance.totalGeneralBalance) +
            toMinorUnits(creditBalance.totalAvailableCredit);
        const remainingFunds = Number(fromMinorUnits(remainingFundsMinor));
    
    
    return {
    userFirstName,
    remainingFunds,
    recentTransactions: RecentTransactions.map(transaction => ({
        ...transaction,
        amount: Number(transaction.amount)
    })),
    topCategories: categories.map(category => ({
        ...category,
        totalSpent: Number(category.totalSpent)
    })),
    mostSpendingAccount: mostSpending[0]
        ? { ...mostSpending[0], totalSpent: Number(mostSpending[0].totalSpent) }
        : null
    }
}
module.exports = {
    dashboard
};
