const pool = require('../config/db');
const { toMinorUnits, fromMinorUnits } = require('../utils/money');
const { randomAccountColor } = require('../utils/accountColor');
const bumpDataVersion = (client, userId) => client.query('UPDATE users SET data_version=data_version+1 WHERE id=$1', [userId]);
const createAccount = async (data, userId) => pool.runInTransaction(async client => {
    const credit = data.type === 'credit_card';
    const amount = toMinorUnits(data.openingBalance);
    const balance = fromMinorUnits(credit ? -amount : amount);
    const limit = credit ? fromMinorUnits(toMinorUnits(data.creditLimit)) : null;
    const result = await client.query(`INSERT INTO accounts(user_id,name,type,currency,opening_balance,balance,credit_limit,due_day,color)
        SELECT $1,$2,$3,currency,$4,$5,$6,$7,$8 FROM users WHERE id=$1 RETURNING id`, [userId,data.name,data.type,balance,balance,limit,credit ? data.dueDay : null,randomAccountColor()]);
    await bumpDataVersion(client,userId);
    return result.rows[0].id;
});
const getAccounts = async userId => {
    const { rows } = await pool.query(`SELECT id,name,type,balance,currency,color,credit_limit AS "creditLimit",due_day AS "dueDay",
      CASE WHEN type='credit_card' THEN credit_limit + balance ELSE NULL END AS "availableCredit"
      FROM accounts WHERE user_id=$1 AND is_archived=false ORDER BY created_at DESC`,[userId]);
    const money = value => value == null ? null : fromMinorUnits(toMinorUnits(value));
    return rows.map(row => ({ ...row, balance: money(row.balance), creditLimit: money(row.creditLimit), availableCredit: money(row.availableCredit) }));
};
const updateAccount = async (id,userId,data) => pool.runInTransaction(async client => {
    const { rows } = await client.query('UPDATE accounts SET name=COALESCE($1,name),color=COALESCE($2,color),is_archived=COALESCE($3,is_archived) WHERE id=$4 AND user_id=$5 RETURNING id',[data.name,data.color,data.isArchived,id,userId]);
    if (!rows.length) { const e = new Error('Account not found'); e.status=404; throw e; }
    await bumpDataVersion(client,userId);
});
module.exports = { createAccount,getAccounts,updateAccount,bumpDataVersion };
