import { sequelize } from "../config/database";
import { Sale, Purchase } from "../models";

beforeAll(async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
});

afterEach(async () => {
  await Sale.destroy({ where: {}, truncate: true });
  await Purchase.destroy({ where: {}, truncate: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe("VAT Companion API", () => {
  describe("API Test Init", () => {
    it("should init API test", () => {
      expect(true).toBe(true);
    });
  });
});
