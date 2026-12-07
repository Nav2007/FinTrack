const pool=require('../config/db');const bcrypt=require('bcryptjs');
const getProfile=async userId=>{
 const {rows}=await pool.query(`SELECT u.first_name,u.last_name,u.username,u.email,u.currency,u.profile_photo,u.created_at,
 (SELECT COUNT(*)::int FROM transactions t WHERE t.user_id=u.id) AS transactions,
 (SELECT COUNT(*)::int FROM accounts a WHERE a.user_id=u.id AND a.is_archived=false) AS account_count,
 (SELECT COUNT(*)::int FROM categories c WHERE c.user_id=u.id) AS categories FROM users u WHERE u.id=$1`,[userId]);
 if(!rows.length){const e=new Error('User not found');e.status=404;throw e;}const u=rows[0];
 return {firstName:u.first_name,lastName:u.last_name,username:u.username,email:u.email,currency:u.currency,profilePhoto:u.profile_photo,createdAt:u.created_at,stats:{transactions:u.transactions,accounts:u.account_count,customCategories:u.categories}};
};
const updateProfile=async(userId,firstName,lastName,currency,profilePhoto)=>pool.query('UPDATE users SET first_name=$1,last_name=$2,currency=$3,profile_photo=$4 WHERE id=$5',[firstName,lastName,currency,profilePhoto,userId]);
const changePassword=async(userId,currentPassword,newPassword)=>pool.runInTransaction(async client=>{
 const {rows}=await client.query('SELECT password_hash FROM users WHERE id=$1 FOR UPDATE',[userId]);if(!rows.length){const e=new Error('User not found');e.status=404;throw e;}
 if(!(await bcrypt.compare(currentPassword,rows[0].password_hash))){const e=new Error('Current password is incorrect.');e.status=400;e.field='currentPassword';throw e;}
 const hash=await bcrypt.hash(newPassword,12);await client.query('UPDATE users SET password_hash=$1 WHERE id=$2',[hash,userId]);
});
module.exports={getProfile,updateProfile,changePassword};
