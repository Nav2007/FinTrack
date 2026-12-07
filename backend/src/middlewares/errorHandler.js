const logger = require("../config/logger");

const errorHandler = (err, req, res, next) => {
    const duplicateKey = err.code === "ER_DUP_ENTRY";
    const status = duplicateKey ? 409 : (err.status || 500);
    logger.error({ err, status, method: req.method, path: req.originalUrl }, "Request failed");
    const message = duplicateKey
        ? "A record with those details already exists."
        : status >= 500
            ? "Internal Server Error"
            : (err.message || "Request failed");
    res.status(status).json({
        message,
        field: duplicateKey ? null : (err.field || null)
    });
};

module.exports = errorHandler;
