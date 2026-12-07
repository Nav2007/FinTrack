const pool=require('../config/db');
const {toMinorUnits,fromMinorUnits}=require('../utils/money');
const amount=v=>Number(fromMinorUnits(toMinorUnits(v)));
const getAnalytics=async userId=>{
 const client=await pool.connect();
 try{
  await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
  const u=await client.query('SELECT timezone,currency FROM users WHERE id=$1',[userId]);
  if(!u.rows.length){const e=new Error('User not found');e.status=401;throw e;}
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:u.rows[0].timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const d=Object.fromEntries(parts.map(x=>[x.type,x.value]));const today=`${d.year}-${d.month}-${d.day}`;
  const start=new Date(`${today}T00:00:00Z`);start.setUTCDate(start.getUTCDate()-364);const startDate=start.toISOString().slice(0,10);
  const base=`FROM transactions t JOIN accounts a ON a.id=t.account_id WHERE t.user_id=$1 AND t.kind='standard' AND t.deleted_at IS NULL AND a.is_archived=false`;
  const totals=await client.query(`SELECT COALESCE(SUM(t.amount) FILTER(WHERE t.direction='in'),0) income,COALESCE(SUM(t.amount) FILTER(WHERE t.direction='out'),0) expense ${base}`,[userId]);
  const average=await client.query(`SELECT COALESCE(ROUND(AVG(day_total),2),0) avg FROM generate_series($2::date,$3::date,'1 day') d(day) LEFT JOIN LATERAL (SELECT COALESCE(SUM(t.amount),0) day_total ${base} AND t.direction='out' AND t.txn_date=d.day::date) daily ON true`,[userId,startDate,today]);
  const monthly=await client.query(`SELECT to_char(date_trunc('month',t.txn_date),'YYYY-MM') AS "month",COALESCE(SUM(t.amount) FILTER(WHERE t.direction='in'),0) AS income,COALESCE(SUM(t.amount) FILTER(WHERE t.direction='out'),0) AS expense ${base} GROUP BY 1 ORDER BY 1`,[userId]);
  const byCategory=async direction=>client.query(`SELECT c.name category,SUM(t.amount) amount FROM transactions t JOIN accounts a ON a.id=t.account_id JOIN categories c ON c.id=t.category_id AND c.kind=$2 WHERE t.user_id=$1 AND t.kind='standard' AND t.deleted_at IS NULL AND a.is_archived=false AND t.direction=$3 GROUP BY c.id,c.name ORDER BY amount DESC`,[userId,direction,direction==='expense'?'out':'in']);
  const expenses=await byCategory('expense');
  const incomes=await byCategory('income');
  const heat=await client.query(`SELECT t.txn_date date,SUM(t.amount) amount ${base} AND t.direction='out' AND t.txn_date BETWEEN $2::date AND $3::date GROUP BY t.txn_date ORDER BY t.txn_date`,[userId,startDate,today]);
  const incomeMinor=toMinorUnits(totals.rows[0].income),expenseMinor=toMinorUnits(totals.rows[0].expense),netMinor=incomeMinor-expenseMinor;
  const income=Number(fromMinorUnits(incomeMinor)),expense=Number(fromMinorUnits(expenseMinor)),netSavings=Number(fromMinorUnits(netMinor));
  await client.query('COMMIT');
  return {currency:u.rows[0].currency,overview:{totalIncome:income,totalExpense:expense,netSavings,savingsRate:incomeMinor===0?0:Number(BigInt(netMinor)*10000n/BigInt(incomeMinor))/100,averageDailyExpense:amount(average.rows[0].avg)},monthlyTrend:monthly.rows.map(x=>({month:x.month,income:amount(x.income),expense:amount(x.expense)})),expenseByCategory:expenses.rows.map(x=>({category:x.category,amount:amount(x.amount)})),incomeByCategory:incomes.rows.map(x=>({category:x.category,amount:amount(x.amount)})),heatmap:heat.rows.map(x=>({date:x.date,amount:amount(x.amount)}))};
 }catch(e){try{await client.query('ROLLBACK');}catch{}throw e;}finally{client.release();}
};
module.exports={getAnalytics};
