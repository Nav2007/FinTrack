const pool=require('../config/db');
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
const env=require('../config/env');
const register=async({firstName,lastName,username,email,password,currency='INR',timezone='Asia/Kolkata'})=>{
 try { new Intl.DateTimeFormat('en-US',{timeZone:timezone}).format(); }
 catch { const e=new Error('Enter a valid IANA timezone');e.status=400;e.field='timezone';throw e; }
 const passwordHash=await bcrypt.hash(password,12);
 try { await pool.query(`INSERT INTO users(first_name,last_name,username,email,password_hash,currency,timezone) VALUES($1,$2,$3,$4,$5,$6,$7)`,[firstName,lastName??null,username,email,passwordHash,currency,timezone]); }
 catch(error) { if(error.code==='23505'){error.status=409;error.field=error.constraint?.includes('email')?'email':'username';} throw error; }
};
const login=async(username,password)=>{
 const {rows}=await pool.query('SELECT id,password_hash,currency FROM users WHERE lower(username)=lower($1)',[username]);
 if(!rows.length){const e=new Error('No account exists with this username.');e.status=400;e.field='username';throw e;}
 if(!(await bcrypt.compare(password,rows[0].password_hash))){const e=new Error('Incorrect password.');e.status=400;e.field='password';throw e;}
 return {token:jwt.sign({userId:rows[0].id},env.JWT_SECRET_KEY,{expiresIn:env.JWT_EXPIRES_IN}),currency:rows[0].currency};
};
module.exports={register,login};
