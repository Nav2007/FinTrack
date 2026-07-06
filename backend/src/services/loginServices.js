const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const login = async (username, password) => {

    const [rows] = await pool.query(
        "SELECT id, password_hash FROM users WHERE username = ?",
        [username]
    );

    if (rows.length === 0) {
        const error = new Error("Invalid username or password");
        error.status = 400;
        error.field = "password";
        throw error;
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isMatch) {
        const error = new Error("Invalid username or password");
        error.status = 400;
        error.field = "password";
        throw error;
    }

    const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "5m" }
    );

    return { token };
};

module.exports = {
    login,
};