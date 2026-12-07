const logger = require("../config/logger");

const errorHandler = (err, req, res, next) => {
    const duplicateKey = err.code === "23505" || err.code === "ER_DUP_ENTRY";
    const constraintFailure = err.code === '23503' || err.code === '23514';
    const status = duplicateKey ? 409 : (constraintFailure ? 400 : (err.status || 500));
    (req.log || logger).error({ err, status, method: req.method, path: req.originalUrl, requestId: req.id }, "Request failed");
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
