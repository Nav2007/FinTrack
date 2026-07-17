const {
    createCreditAccount
} = require("../services/creditAccountServices");

const creditAccountRegister = async (req, res, next) => {

    try {

        const {
            name,
            creditLimit,
            currentOutstanding,
            dueDay,
            color
        } = req.body;

        await createCreditAccount(
            name,
            creditLimit,
            currentOutstanding,
            dueDay,
            color,
            req.user.userId
        );

        res.status(201).json({
            message: "Account created successfully"
        });

    } catch (err) {
        next(err);
    }

};

module.exports = {
    creditAccountRegister
};