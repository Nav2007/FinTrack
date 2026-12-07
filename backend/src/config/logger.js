const pino = require("pino");

module.exports = pino({
    redact: {
        paths: [
            "req.headers.authorization", "req.body.password", "req.body.currentPassword",
            "req.body.newPassword", "req.body.confirmPassword", "password", "password_hash"
        ],
        censor: "[REDACTED]"
    }
});
