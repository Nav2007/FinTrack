const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const env = require("./config/env");
const pool = require("./config/db");
const logger = require("./config/logger");
const authRoutes = require("./routes/authRoutes");
const accountRoutes = require("./routes/accountRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const profileRoutes = require("./routes/profileRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const errorHandler = require("./middlewares/errorHandler");
const requestId = require('./middlewares/requestId');

const app = express();
const origins = new Set(env.corsOrigins);
app.use(helmet());
app.use(requestId);
app.use(cors({
    origin(origin, callback) {
        if (!origin || origins.has(origin)) return callback(null, true);
        const error = new Error("Origin is not allowed by CORS");
        error.status = 403;
        callback(error);
    }
}));
app.use(express.json());

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many authentication attempts. Try again later.", field: null }
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.status(200).json({ status: "ok", database: "ok" });
    } catch (error) {
        logger.error({ err: error }, "Health check database ping failed");
        res.status(503).json({ status: "unavailable", database: "unavailable" });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/categories", categoryRoutes);
app.use(errorHandler);

module.exports = app;
