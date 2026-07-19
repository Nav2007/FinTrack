const pool = require("../config/db");

const authorize=async(userId,accountType,accountId)=>{
    if(accountType=="general"){
        const [accountExists]=await pool.query("SELECT id FROM general_accounts where  id=?",[accountId])
        if(accountExists.length>0){
            const [belongToUser]=await pool.query("SELECT user_id FROM general_accounts where id=?",[accountId])
            if(belongToUser[0].user_id!==userId){
                const error=new Error("You are unauthorized to perform this operation")
                error.status=403
                error.field="IDONTKNOWWHATTOWRITEGEREI DONT HAVE A FRONTEND" 
                throw error;
            }
        }
        else{
            const error=new Error("Requested account does not not exist")
            error.status=404
            error.field="IDONTKNOWWHATTOWRITEGEREI DONT HAVE A FRONTEND"
            throw error;
        }
    }
    else if(accountType=="credit"){
        const [accountExists]=await pool.query("SELECT id FROM credit_accounts where id=?",[accountId])
        if(accountExists.length>0){
            const [belongToUser]=await pool.query("SELECT user_id FROM credit_accounts where id=?",[accountId])
            if(belongToUser[0].user_id!==userId){
                const error=new Error("You are unauthorized to perform this operation")
                error.status=403
                error.field="IDONTKNOWWHATTOWRITEGEREI DONT HAVE A FRONTEND" 
                throw error;
            }
        }
        else{
            const error=new Error("Requested account does not not exist")
            error.status=404
            error.field="IDONTKNOWWHATTOWRITEGEREI DONT HAVE A FRONTEND"
            throw error;
        }
    }
}

const createTransaction=async(data,tokenUserId)=>{
    const {accountType,accountId,transactionType,categoryId,amount,description,transactionDateTime}=data
    await authorize(tokenUserId,accountType,accountId)
    const mysqlDateTime = new Date(transactionDateTime).toISOString().slice(0, 19).replace("T", " ");

    const con=await pool.getConnection()
    try{
        await con.beginTransaction()
           if(accountType==="general"){
                const [balance_now]=await con.query("SELECT current_balance from general_accounts where id=? FOR UPDATE",[accountId])
                if(transactionType==="income"){
                await con.query(`INSERT INTO transactions 
                            (account_type,account_id,transaction_type,category_id,amount,description,user_id,transaction_datetime)
                            VALUES (?,?,?,?,?,?,?,?)`,
                            [accountType,accountId,transactionType,categoryId,amount,description,tokenUserId,mysqlDateTime])
                await con.query(`UPDATE general_accounts SET current_balance=current_balance+? WHERE id=?`,[amount,accountId])
                }
                else{
                    
                    if(amount>Number(balance_now[0].current_balance)){
                        const err=new Error("expenses cannot exceed account balance")
                        err.status=400
                        err.field="IDENTKSNOEJDFKSDJFKJ"
                        throw err;
                    }
                    await con.query(`INSERT INTO transactions 
                            (account_type,account_id,transaction_type,category_id,amount,description,user_id,transaction_datetime)
                            VALUES (?,?,?,?,?,?,?,?)`,
                            [accountType,accountId,transactionType,categoryId,amount,description,tokenUserId,mysqlDateTime])
                    await con.query(`UPDATE general_accounts SET current_balance=current_balance-? WHERE id=?`,[amount,accountId])
                    
                }
            }
            else if(accountType==="credit")
            {
                const [accRows] = await con.query(`SELECT current_outstanding, credit_limit FROM credit_accounts WHERE id=? FOR UPDATE`,[accountId])
                const currentOutstanding = Number(accRows[0].current_outstanding)
                const creditLimit = Number(accRows[0].credit_limit)

    if(transactionType === "expense"){
        const newOutstanding = currentOutstanding + Number(amount)

        if(newOutstanding > creditLimit){
            const err = new Error("Transaction exceeds available credit limit")
            err.status = 400
            err.field = "amount"
            throw err;
        }

        await con.query(`INSERT INTO transactions 
                (account_type,account_id,transaction_type,category_id,amount,description,user_id,transaction_datetime)
                VALUES (?,?,?,?,?,?,?,?)`,
                [accountType,accountId,transactionType,categoryId,amount,description,tokenUserId,mysqlDateTime])

        await con.query(`UPDATE credit_accounts SET current_outstanding=current_outstanding+? WHERE id=?`,
                [amount,accountId])
    }
    else
        { 
        const newOutstanding=currentOutstanding-Number(amount)
        if(newOutstanding<0){
            const err=new Error("Payment cannot exceed current outstanding balance")
            err.status=400
            err.field="IDK DIS SHI"
            throw err;
        }

        await con.query(`INSERT INTO transactions (account_type,account_id,transaction_type,category_id,amount,description,user_id,transaction_datetime) VALUES (?,?,?,?,?,?,?,?)`,[accountType,accountId,transactionType,categoryId,amount,description,tokenUserId,mysqlDateTime])
        await con.query(`UPDATE credit_accounts SET current_outstanding=current_outstanding-? WHERE id=?`,[amount,accountId])
        }
    }
        await con.commit()
    }catch(err){
        await con.rollback()
        throw err
    }finally{
        con.release()
    }
}

const deleteTransaction=async (transactionId,tokenUserId)=>{

    const con=await pool.getConnection()
    try{
        await con.beginTransaction();
        const [trans]=await con.query(`SELECT account_type,account_id,amount,transaction_type FROM transactions WHERE id=? FOR UPDATE`,[transactionId])
        if (trans.length=== 0) 
        {
            const err = new Error("Transaction not found");
            err.status = 404;
            throw err;
        }
        const accountType = trans[0].account_type;
        const accountId = trans[0].account_id;
        const txnAmount = Number(trans[0].amount);
        const transactionType = trans[0].transaction_type;
        await authorize(tokenUserId,trans[0].account_type,trans[0].account_id)
        if(accountType==="general"){
            if(transactionType==="income")
            {
            const [gen]=await con.query(`SELECT current_balance from general_accounts WHERE id=? FOR UPDATE`,[accountId])
            if(Number(gen[0].current_balance)<Number(trans[0].amount)){
                const err=new Error("This transaction cannot be deleted since transaction amount is more than account balance")
                err.status=400
                err.field="IDK DIS SHIIIIH"
                throw err
            }
            await con.query(`UPDATE general_accounts SET current_balance=current_balance-? WHERE id=?  `,[txnAmount,accountId])
            await con.query(`DELETE from transactions WHERE id=?`,[transactionId])

            }
            else if(transactionType==="expense"){
                await con.query(`UPDATE general_accounts SET current_balance=current_balance+? WHERE id=?  `,[txnAmount,accountId])
                await con.query(`DELETE from transactions WHERE id=?`,[transactionId])
            }
            else{
                const err=new Error("Not valid")
                err.status=400
                err.field="IDKKK"
                throw err
            }
        }
        else if(accountType==="credit"){
            const [cre] = await con.query(`SELECT current_outstanding, credit_limit FROM credit_accounts WHERE id=? FOR UPDATE`,[accountId])
            const outstanding = Number(cre[0].current_outstanding);
            const creditLimit = Number(cre[0].credit_limit);

            if (transactionType==="income") {
                    if (outstanding + txnAmount > creditLimit) {
                        const err = new Error("This payment cannot be deleted because it would exceed the credit limit.");
                        err.status = 400;
                        err.field = "farrrrrrrr";
                        throw err;
                    }

                    await con.query(`UPDATE credit_accounts SET current_outstanding = current_outstanding + ? WHERE id=?`,[txnAmount, accountId]);

                }
            else if (transactionType === "expense") {
                if (outstanding < txnAmount) {
                    const err = new Error("This transaction cannot be deleted because it would make the outstanding balance negative.");
                    err.status = 400;
                    err.field = "farrrr";
                    throw err;
                }
                await con.query(`UPDATE credit_accounts SET current_outstanding = current_outstanding - ? WHERE id=?`,[txnAmount, accountId]);
            }
            else {

                const err = new Error("Invalid transaction type");
                err.status = 400;
                err.field-"invvadfdjfdf"
                throw err;

            }

            await con.query(`DELETE FROM transactions WHERE id= ?`,[transactionId]);
        }

    await con.commit();
    }
    catch(err){
        await con.rollback()
        throw err
    }finally{
        con.release()
    }
}

const getTransactions = async (tokenUserId, filters) => {
    const {
        minAmt,
        maxAmt,
        startDate,
        endDate,
        accountId,
        accountType
    } = filters;

    let command = `
        SELECT
            t.id,
            t.transaction_type AS transactionType,
            t.amount,
            t.description,
            t.transaction_datetime AS transactionDateTime,

            t.account_type AS accountType,
            t.account_id AS accountId,

            c.name AS categoryName,
            c.type AS categoryType,

            CASE
                WHEN t.account_type = 'general' THEN ga.name
                WHEN t.account_type = 'credit' THEN ca.name
            END AS accountName

        FROM transactions t

        LEFT JOIN categories c
            ON c.id = t.category_id

        LEFT JOIN general_accounts ga
            ON t.account_type = 'general'
            AND ga.id = t.account_id

        LEFT JOIN credit_accounts ca
            ON t.account_type = 'credit'
            AND ca.id = t.account_id

        WHERE t.user_id = ?
    `;

    const params = [tokenUserId];

    if (minAmt !== undefined) {
        command += " AND t.amount >= ?";
        params.push(Number(minAmt));
    }

    if (maxAmt !== undefined) {
        command += " AND t.amount <= ?";
        params.push(Number(maxAmt));
    }

    if (startDate !== undefined) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);

        command += " AND t.transaction_datetime >= ?";
        params.push(start);
    }

    if (endDate !== undefined) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        command += " AND t.transaction_datetime <= ?";
        params.push(end);
    }

    if (accountId !== undefined && accountType !== undefined) {
        command += " AND t.account_type = ? AND t.account_id = ?";
        params.push(accountType, Number(accountId));
    }

    command += " ORDER BY t.transaction_datetime DESC";

    const [transactions] = await pool.query(command, params);

    return transactions;
};

module.exports = {
    createTransaction,
    deleteTransaction,
    getTransactions
};