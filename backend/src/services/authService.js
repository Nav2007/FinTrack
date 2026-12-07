const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env");

const register = async ({ firstName, lastName, username, email, password, currency = "INR" }) => {
    const [existing] = await pool.query(
        "SELECT username, email FROM users WHERE username = ? OR email = ?",
        [username, email]
    );
    if (existing.some(user => user.email === email)) {
        const error = new Error("Email already registered");
        error.status = 409;
        error.field = "email";
        throw error;
    }
    if (existing.some(user => user.username === username)) {
        const error = new Error("Username already taken");
        error.status = 409;
        error.field = "username";
        throw error;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await pool.query(
        `INSERT INTO users (first_name, last_name, username, email, password_hash, currency)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [firstName, lastName ?? null, username, email, passwordHash, currency]
    );
};

const login = async (username, password) => {
    const [users] = await pool.query(
        "SELECT id, password_hash FROM users WHERE username = ?",
        [username]
    );
    if (users.length === 0) {
        const error = new Error("No account exists with this username.");
        error.status = 400;
        error.field = "username";
        throw error;
    }
    if (!(await bcrypt.compare(password, users[0].password_hash))) {
        const error = new Error("Incorrect password.");
        error.status = 400;
        error.field = "password";
        throw error;
    }
    const token = jwt.sign({ userId: users[0].id }, env.JWT_SECRET_KEY, { expiresIn: env.JWT_EXPIRES_IN });
    return { token };
};

module.exports = { register, login };
