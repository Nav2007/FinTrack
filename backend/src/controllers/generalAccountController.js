const {
    createGeneralAccount
} = require("../services/generalAccountServices");

const generalAccountRegister = async (req, res, next) => {

    try {

        const {
            name,
            openingBalance,
            color
        } = req.body;

        await createGeneralAccount(
            name,
            openingBalance,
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
    generalAccountRegister
};