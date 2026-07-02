const express = require("express");

const router = express.Router();

const validate = require("../middlewares/validate");

const { register } = require("../controllers/authController");
const { loginUser } = require("../controllers/loginController");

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
    loginUser
);

module.exports = router;