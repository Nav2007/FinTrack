const {
    getGeneralAccounts
} = require("../services/generalAccountServices");

const {
    getCreditAccounts
} = require("../services/creditAccountServices");

const getAccounts = async (req, res, next) => {

    try {

        const generalAccounts = await getGeneralAccounts(
            req.user.userId
        );

        const creditAccounts = await getCreditAccounts(
            req.user.userId
        );

        const accounts = [
            ...generalAccounts.map(account => ({
                ...account,
                type: "general",
            })),
            ...creditAccounts.map(account => ({
                ...account,
                type: "credit",
            })),
        ];

        res.status(200).json({
            accounts,
        });

    } catch (err) {
        next(err);
    }

};

module.exports = {
    getAccounts
};