const app = require("./src/app");
const env = require("./src/config/env");
const logger = require("./src/config/logger");

app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, "FinTrack API listening");
});
