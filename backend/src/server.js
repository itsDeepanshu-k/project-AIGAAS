require("dotenv").config();
const app = require("./app");
const logger = require("./utils/logger");

const PORT = process.env.PORT || 8000;
// CORS is handled in app.js

app.listen(PORT, () => {
    logger.info(`Server running on port: ${PORT}`);
});