import { Sequelize } from "sequelize";
import path from "path";

export const DB_PATH = path.join(process.cwd(), "dev.sqlite");

const sequelize = new Sequelize({
  logging: false,
  dialect: "sqlite",
  storage: DB_PATH,
});

export { sequelize };
