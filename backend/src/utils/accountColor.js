const { randomInt } = require("node:crypto");

const ACCOUNT_COLORS = [
    "#2563EB", "#7C3AED", "#0891B2", "#059669",
    "#D97706", "#DC2626", "#DB2777", "#4F46E5"
];

const randomAccountColor = () => ACCOUNT_COLORS[randomInt(ACCOUNT_COLORS.length)];

module.exports = { randomAccountColor };
