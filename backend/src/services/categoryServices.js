const pool = require("../config/db");

const createCategory = async (name, userId, type) => {

    const [existingCategory] = await pool.query(
        `SELECT id
         FROM categories
         WHERE type = ?
         AND name = ?
         AND (user_id = ? OR user_id IS NULL)`,
        [type, name, userId]
    );

    if (existingCategory.length > 0) {
        const error = new Error("Category already exists.");
        error.status = 400;
        error.field = "name";
        throw error;
    }

    const [result] = await pool.query(
        `INSERT INTO categories (user_id, type, name)
         VALUES (?, ?, ?)`,
        [userId, type, name]
    );

    return {
        id: result.insertId,
        name,
        type
    };
};

const getCategories = async (userId) => {

    const [categories] = await pool.query(
        `SELECT id, name, type
         FROM categories
         WHERE user_id = ?
            OR user_id IS NULL
         ORDER BY type, name`,
        [userId]
    );

    return categories;
};

module.exports = {
    createCategory,
    getCategories
};