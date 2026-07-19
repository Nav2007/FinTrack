const express = require("express");
const router = express.Router();

const authenticate = require("../middlewares/authenticate");
const { analytics } = require("../controllers/analyticsController");

router.get("/", authenticate, analytics);

module.exports = router;