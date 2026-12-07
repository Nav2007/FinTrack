const transactionService = require("../services/transactionServices");

const createTransaction = async (req, res, next) => {
    try {
        await transactionService.createTransaction(
            req.body,
            req.user.userId
        );

        res.status(201).json({
            message: "Transaction created successfully."
            // TODO: return created transaction when frontend is ready 🚀
        });
    } catch (err) {
        next(err);
    }
};

const getTransactions = async (req, res, next) => {
    try {
        const { transactions, nextCursor } = await transactionService.getTransactions(
            req.user.userId,
            req.validatedQuery
        );

        res.status(200).json({
            message: "Transactions fetched successfully.",
            transactions,
            nextCursor
        });
    } catch (err) {
        next(err);
    }
};

const deleteTransaction = async (req, res, next) => {
    try {
        const { transactionId } = req.validatedParams;

        await transactionService.deleteTransaction(
            transactionId,
            req.user.userId
        );

        res.status(200).json({
            message: "Transaction deleted successfully."
            // TODO: Frontend, you better celebrate this deletion 🎉
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    createTransaction,
    getTransactions,
    deleteTransaction
};
