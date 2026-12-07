const pool=require('../config/db');
const createCategory=async(name,userId,kind)=>{
 const {rows}=await pool.query(`INSERT INTO categories(user_id,kind,name) VALUES($1,$2,$3) RETURNING id,name,kind`,[userId,kind,name]);
 return rows[0];
};
const getCategories=async userId=>{
 const {rows}=await pool.query(`SELECT c.id,c.name,c.kind,c.is_archived AS "isArchived",g.id AS "groupId",g.name AS "groupName"
 FROM categories c LEFT JOIN category_groups g ON g.id=c.group_id WHERE (c.user_id=$1 OR c.user_id IS NULL) AND c.is_archived=false ORDER BY c.kind,g.sort_order,c.name`,[userId]);
 return rows;
};
const archiveCategory=async(id,userId)=>{
 const {rowCount}=await pool.query('UPDATE categories SET is_archived=true WHERE id=$1 AND user_id=$2',[id,userId]);
 if(!rowCount){const e=new Error('Category not found');e.status=404;throw e;}
};
module.exports={createCategory,getCategories,archiveCategory};
