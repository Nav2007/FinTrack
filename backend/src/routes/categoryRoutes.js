const express = require("express");

const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");

const {
    categoryValidationSchema
} = require("../validations/categoryValidation");

const categoryController = require("../controllers/categoryController");

const router = express.Router();

router.post(
    "/",
    authenticate,
    validate(categoryValidationSchema),
    categoryController.createCategory
);

router.get(
    "/",
    authenticate,
    categoryController.getCategories
);

module.exports = router;