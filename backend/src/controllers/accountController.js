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

        res.status(200).json({
            generalAccounts,
            creditAccounts
        });

    } catch (err) {
        next(err);
    }

};

module.exports = {
    getAccounts
};