const express = require("express");

const router = express.Router();

const validate = require("../middlewares/validate");

const { register, login } = require("../controllers/authController");

const {
    registerSchema,
} = require("../validations/authValidation");

const {
    loginSchema,
} = require("../validations/loginValidation");

router.post(
    "/register",
    validate(registerSchema),
    register
);

router.post(
    "/login",
    validate(loginSchema),
    login
);

module.exports = router;
