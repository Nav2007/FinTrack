const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const getProfile = async (userId) => {

    const [[user]] = await pool.query(
        `
        SELECT
            first_name,
            last_name,
            username,
            email,
            currency,
            profile_photo,
            created_at
        FROM users
        WHERE id=?
        `,
        [userId]
    );

    const [
        [[transactions]],
        [[generalAccounts]],
        [[creditAccounts]],
        [[categories]]
    ] = await Promise.all([

        pool.query(
            `SELECT COUNT(*) total
             FROM transactions
             WHERE user_id=?`,
            [userId]
        ),

        pool.query(
            `SELECT COUNT(*) total
             FROM general_accounts
             WHERE user_id=?
             AND is_archived=0`,
            [userId]
        ),

        pool.query(
            `SELECT COUNT(*) total
             FROM credit_accounts
             WHERE user_id=?
             AND is_archived=0`,
            [userId]
        ),

        pool.query(
            `SELECT COUNT(*) total
             FROM categories
             WHERE user_id=?`,
            [userId]
        )

    ]);

    return {
        firstName: user.first_name,
        lastName: user.last_name,
        username: user.username,
        email: user.email,
        currency: user.currency,
        profilePhoto: user.profile_photo,
        createdAt: user.created_at,
        stats: {
            transactions: transactions.total,
            generalAccounts: generalAccounts.total,
            creditAccounts: creditAccounts.total,
            customCategories: categories.total
        }
    };

};

const updateProfile = async (
    userId,
    firstName,
    lastName,
    currency,
    profilePhoto
) => {

    await pool.query(
        `
        UPDATE users
        SET
            first_name=?,
            last_name=?,
            currency=?,
            profile_photo=?
        WHERE id=?
        `,
        [
            firstName,
            lastName,
            currency,
            profilePhoto,
            userId
        ]
    );

};

const changePassword = async (
    userId,
    currentPassword,
    newPassword
) => {

    const [[user]] = await pool.query(
        `
        SELECT password_hash
        FROM users
        WHERE id=?
        `,
        [userId]
    );

    const match = await bcrypt.compare(
        currentPassword,
        user.password_hash
    );

    if (!match) {

        const error = new Error("Current password is incorrect.");
        error.status = 400;
        error.field = "currentPassword";
        throw error;

    }

    const hashedPassword = await bcrypt.hash(
        newPassword,
        12
    );

    await pool.query(
        `
        UPDATE users
        SET password_hash=?
        WHERE id=?
        `,
        [
            hashedPassword,
            userId
        ]
    );

};

module.exports = {
    getProfile,
    updateProfile,
    changePassword
};
