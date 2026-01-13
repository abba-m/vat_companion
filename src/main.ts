import http from "http";
import { app } from "./app";
import { normalizePort } from "./utils";
import { createLogger } from "./utils/logger";
import { sequelize } from "./config/database";

//Server setup
const logger = createLogger("Server");
const PORT = normalizePort(process.env.PORT || 3000);

// Boot server
http.createServer(app).listen(PORT, async () => {
  sequelize
    .authenticate()
    .then(async () => {
      await sequelize.sync({ alter: true });
      logger.info(`Server is running on port: ${PORT}`);
    })
    .catch((error) => {
      logger.error({ error }, "Failed to connect to database");
      process.exit(1);
    });
});
