const express = require("express");

const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");
const validateParams = require("../middlewares/validateParams");

const { categoryValidationSchema, categoryIdSchema } = require("../validations/categoryValidation");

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

router.patch('/:id/archive', authenticate, validateParams(categoryIdSchema), categoryController.archiveCategory);

module.exports = router;
