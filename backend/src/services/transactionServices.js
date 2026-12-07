const pool=require('../config/db');
const {toMinorUnits,fromMinorUnits}=require('../utils/money');
const {bumpDataVersion}=require('./accountServices');
const fail=(message,status=400,field='amount')=>Object.assign(new Error(message),{status,field});
const localDate=(instant,timezone)=>{
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(instant));
 const p=Object.fromEntries(parts.map(x=>[x.type,x.value])); return `${p.year}-${p.month}-${p.day}`;
};
const createTransaction=async(data,userId)=>pool.runInTransaction(async client=>{
 const {accountId,transactionType,categoryId,amount,description,payeeName,transactionDateTime}=data;
 const amt=toMinorUnits(amount); const direction=transactionType==='income'?'in':'out';
 const accountResult=await client.query('SELECT id,type,balance,credit_limit FROM accounts WHERE id=$1 AND user_id=$2 AND is_archived=false FOR UPDATE',[accountId,userId]);
 if(!accountResult.rows.length)throw fail('Account not found',404,null);
 const account=accountResult.rows[0];
 const categoryResult=await client.query(`SELECT id FROM categories WHERE id=$1 AND kind=$2 AND is_archived=false AND (user_id=$3 OR user_id IS NULL)`,[categoryId,transactionType,userId]);
 if(!categoryResult.rows.length)throw fail('Category not found',404,null);
 let balance=toMinorUnits(account.balance);
 const next=balance+(direction==='in'?amt:-amt);
 if(account.type==='credit_card'){
   const limit=toMinorUnits(account.credit_limit);
   if(next < -limit)throw fail('Transaction exceeds available credit limit');
   if(next > 0)throw fail('Payment cannot exceed current outstanding balance');
 } else if(next<0)throw fail('Expenses cannot exceed the account balance');
 let payeeId=null;
 if(payeeName?.trim()){
   const name=payeeName.trim(), normalized=name.normalize('NFKC').toLocaleLowerCase('en-US');
   const payee=await client.query(`INSERT INTO payees(user_id,name,normalized_name) VALUES($1,$2,$3) ON CONFLICT(user_id,normalized_name) DO UPDATE SET name=EXCLUDED.name RETURNING id`,[userId,name,normalized]);
   payeeId=payee.rows[0].id;
 }
 const {rows:userRows}=await client.query('SELECT timezone FROM users WHERE id=$1',[userId]);
 if(!userRows.length)throw fail('User not found',401,null);
 const date=localDate(transactionDateTime,userRows[0].timezone);
 const inserted=await client.query(`INSERT INTO transactions(user_id,account_id,kind,direction,amount,category_id,payee_id,description,txn_datetime,txn_date)
   VALUES($1,$2,'standard',$3,$4,$5,$6,$7,$8,$9) RETURNING id`,[userId,accountId,direction,fromMinorUnits(amt),categoryId,payeeId,description??null,transactionDateTime,date]);
 await client.query('UPDATE accounts SET balance=$1 WHERE id=$2 AND user_id=$3',[fromMinorUnits(next),accountId,userId]);
 await bumpDataVersion(client,userId);
 return inserted.rows[0].id;
});
const deleteTransaction=async(id,userId)=>pool.runInTransaction(async client=>{
 const {rows}=await client.query(`SELECT id,account_id,direction,amount FROM transactions WHERE id=$1 AND user_id=$2 AND deleted_at IS NULL FOR UPDATE`,[id,userId]);
 if(!rows.length)throw fail('Transaction not found',404,null);
 const txn=rows[0];
 const ar=await client.query('SELECT id,type,balance,credit_limit FROM accounts WHERE id=$1 AND user_id=$2 FOR UPDATE',[txn.account_id,userId]);
 if(!ar.rows.length)throw fail('Account not found',404,null);
 const account=ar.rows[0], amt=toMinorUnits(txn.amount), balance=toMinorUnits(account.balance);
 const next=balance+(txn.direction==='in'?-amt:amt);
 if(account.type==='credit_card'&&(next>0||next < -toMinorUnits(account.credit_limit)))throw fail('Deleting this transaction would violate the credit limit');
 if(account.type!=='credit_card'&&next<0)throw fail('Deleting this transaction would make the balance negative');
 await client.query('UPDATE accounts SET balance=$1 WHERE id=$2 AND user_id=$3',[fromMinorUnits(next),account.id,userId]);
 await client.query('UPDATE transactions SET deleted_at=now(),updated_at=now() WHERE id=$1 AND user_id=$2',[id,userId]);
 await bumpDataVersion(client,userId);
});
const getTransactions=async(userId,filters)=>{
 let sql=`SELECT t.id,t.kind,t.direction,CASE t.direction WHEN 'in' THEN 'income' ELSE 'expense' END AS "transactionType",t.amount,t.description,t.txn_datetime AS "transactionDateTime",t.txn_date AS "transactionDate",t.account_id AS "accountId",a.name AS "accountName",c.name AS "categoryName",c.kind AS "categoryType",p.name AS "payeeName" FROM transactions t JOIN accounts a ON a.id=t.account_id LEFT JOIN categories c ON c.id=t.category_id LEFT JOIN payees p ON p.id=t.payee_id WHERE t.user_id=$1 AND t.deleted_at IS NULL`;
 const params=[userId]; const add=(clause,value)=>{params.push(value);sql+=` AND ${clause.replace('?',`$${params.length}`)}`;};
 if(filters.minAmt!==undefined)add('t.amount >= ?',filters.minAmt);
 if(filters.maxAmt!==undefined)add('t.amount <= ?',filters.maxAmt);
 if(filters.startDate!==undefined)add('t.txn_date >= ?',filters.startDate);
 if(filters.endDate!==undefined)add('t.txn_date <= ?',filters.endDate);
 if(filters.accountId!==undefined)add('t.account_id = ?',filters.accountId);
 if(filters.cursor){let c;try{c=JSON.parse(Buffer.from(filters.cursor,'base64url').toString());}catch{throw fail('Invalid pagination cursor',400,'cursor');}
 if(!Number.isSafeInteger(c.id)||typeof c.date!=='string')throw fail('Invalid pagination cursor',400,'cursor');
 params.push(c.date,c.date,c.id);sql+=` AND (t.txn_datetime<$${params.length-2} OR (t.txn_datetime=$${params.length-1} AND t.id<$${params.length}))`;}
 params.push(filters.limit+1);sql+=` ORDER BY t.txn_datetime DESC,t.id DESC LIMIT $${params.length}`;
 const {rows}=await pool.query(sql,params);const hasMore=rows.length>filters.limit;const page=hasMore?rows.slice(0,filters.limit):rows;const last=page[page.length-1];
 const transactions=page.map(row=>({...row,amount:Number(fromMinorUnits(toMinorUnits(row.amount)))}));
 return {transactions,nextCursor:hasMore&&last?Buffer.from(JSON.stringify({date:last.transactionDateTime,id:last.id})).toString('base64url'):null};
};
module.exports={createTransaction,deleteTransaction,getTransactions};
