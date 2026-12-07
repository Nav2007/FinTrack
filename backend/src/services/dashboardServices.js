const pool=require('../config/db');
const {toMinorUnits,fromMinorUnits}=require('../utils/money');
const dashboard=async userId=>{
 const u=await pool.query('SELECT first_name,currency,timezone FROM users WHERE id=$1',[userId]);
 if(!u.rows.length){const e=new Error('User not found');e.status=401;throw e;}
 const [accounts,recent,cats]=await Promise.all([
  pool.query(`SELECT COALESCE(SUM(balance) FILTER(WHERE type<>'credit_card'),0) AS cash,COALESCE(SUM(-balance) FILTER(WHERE type='credit_card'),0) AS owed,COALESCE(SUM(credit_limit+balance) FILTER(WHERE type='credit_card'),0) AS available FROM accounts WHERE user_id=$1 AND is_archived=false`,[userId]),
  pool.query(`SELECT t.id,t.direction AS "transactionType",t.amount,t.description,t.txn_datetime AS "transactionDateTime",c.name AS "categoryName",a.name AS "accountName",p.name AS "payeeName" FROM transactions t JOIN accounts a ON a.id=t.account_id LEFT JOIN categories c ON c.id=t.category_id LEFT JOIN payees p ON p.id=t.payee_id WHERE t.user_id=$1 AND t.deleted_at IS NULL AND a.is_archived=false ORDER BY t.txn_datetime DESC,t.id DESC LIMIT 5`,[userId]),
  pool.query(`SELECT c.id,c.name,SUM(t.amount) AS total FROM transactions t JOIN categories c ON c.id=t.category_id JOIN accounts a ON a.id=t.account_id WHERE t.user_id=$1 AND t.kind='standard' AND t.direction='out' AND t.deleted_at IS NULL AND a.is_archived=false AND t.txn_date BETWEEN date_trunc('month',$2::date)::date AND $2::date GROUP BY c.id,c.name ORDER BY total DESC LIMIT 3`,[userId,new Intl.DateTimeFormat('en-CA',{timeZone:u.rows[0].timezone}).format(new Date())])
 ]);
 const convert=v=>Number(fromMinorUnits(toMinorUnits(v)));
 const cashMinor=toMinorUnits(accounts.rows[0].cash),owedMinor=toMinorUnits(accounts.rows[0].owed),availableMinor=toMinorUnits(accounts.rows[0].available);
 const cash=Number(fromMinorUnits(cashMinor)),owed=Number(fromMinorUnits(owedMinor)),available=Number(fromMinorUnits(availableMinor));
 return {userFirstName:u.rows[0].first_name,currency:u.rows[0].currency,netWorth:Number(fromMinorUnits(cashMinor-owedMinor)),cashTotal:cash,creditOwed:owed,availableCredit:available,
 recentTransactions:recent.rows.map(t=>({...t,amount:convert(t.amount)})),topCategories:cats.rows.map(c=>({id:c.id,name:c.name,totalSpent:convert(c.total)}))};
};
module.exports={dashboard};
