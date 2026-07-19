const express = require("express");

const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const validateQuery = require("../middlewares/validateQuery");

const {
    transactionSchema,
    filterSchema,
} = require("../validations/transactionValidation");

const transactionController = require("../controllers/transactionController");

const router = express.Router();

router.post(
    "/",
    authenticate,
    validate(transactionSchema),
    transactionController.createTransaction
);

router.get(
    "/",
    authenticate,
    validateQuery(filterSchema),
    transactionController.getTransactions
);

router.delete(
    "/:transactionId",
    authenticate,
    transactionController.deleteTransaction
);

module.exports = router;