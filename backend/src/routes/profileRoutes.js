const express = require("express");

const router = express.Router();

const authenticate = require("../middlewares/authenticate");
const validate = require("../middlewares/validate");

const {
    profileSchema,
    changePasswordSchema
} = require("../validations/profileValidation");

const {
    getProfile,
    updateProfile,
    changePassword
} = require("../controllers/profileController");

router.use(authenticate);

router.get(
    "/",
    getProfile
);

router.patch(
    "/",
    validate(profileSchema),
    updateProfile
);

router.patch(
    "/change-password",
    validate(changePasswordSchema),
    changePassword
);

module.exports = router;