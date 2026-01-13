import request from "supertest";
import { app } from "../app";
import { Sale, Purchase } from "../models";
import { getVatRate } from "../config/vat";

describe("Sale Controller", () => {
  describe("POST /sale", () => {
    it("should create a sale with taxable item", async () => {
      const saleData = {
        itemName: "Test Product",
        amount: 100,
        taxable: true,
      };

      const response = await request(app)
        .post("/sale")
        .send(saleData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.itemName).toBe(saleData.itemName);
      expect(response.body.data.amount).toBe(saleData.amount);
      expect(response.body.data.vatAmount).toBeGreaterThan(0);
      expect(response.body.data.totalAmount).toBeGreaterThan(saleData.amount);
    });

    it("should create a sale with non-taxable item", async () => {
      const saleData = {
        itemName: "Test Product",
        amount: 100,
        taxable: false,
      };

      const response = await request(app)
        .post("/sale")
        .send(saleData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.vatAmount).toBe(0);
      expect(response.body.data.totalAmount).toBe(saleData.amount);
    });

    it("should calculate VAT correctly", async () => {
      const vatRate = getVatRate();
      const saleData = {
        itemName: "Test Product",
        amount: 100,
        taxable: true,
      };

      const response = await request(app)
        .post("/sale")
        .send(saleData)
        .expect(201);

      const expectedVat = Number(
        (saleData.amount * (vatRate / 100)).toFixed(2)
      );
      expect(response.body.data.vatAmount).toBe(expectedVat);
      expect(response.body.data.totalAmount).toBe(
        saleData.amount + expectedVat
      );
    });

    it("should return validation error for missing itemName", async () => {
      const saleData = {
        amount: 100,
        taxable: true,
      };

      const response = await request(app)
        .post("/sale")
        .send(saleData)
        .expect(400);

      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toBe("Validation Error");
    });

    it("should return validation error for negative amount", async () => {
      const saleData = {
        itemName: "Test Product",
        amount: -100,
        taxable: true,
      };

      const response = await request(app)
        .post("/sale")
        .send(saleData)
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });

    it("should return validation error for zero amount", async () => {
      const saleData = {
        itemName: "Test Product",
        amount: 0,
        taxable: true,
      };

      const response = await request(app)
        .post("/sale")
        .send(saleData)
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });
  });

  describe("GET /sales", () => {
    it("should get all sales", async () => {
      await Sale.create({
        itemName: "Sale 1",
        amount: 100,
        vatAmount: 7.5,
        totalAmount: 107.5,
      });

      await Sale.create({
        itemName: "Sale 2",
        amount: 200,
        vatAmount: 15,
        totalAmount: 215,
      });

      const response = await request(app).get("/sales").expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(2);
      expect(response.body.data[0]).toHaveProperty("id");
      expect(response.body.data[0]).toHaveProperty("itemName");
      expect(response.body.data[0]).toHaveProperty("amount");
      expect(response.body.data[0]).toHaveProperty("vatAmount");
      expect(response.body.data[0]).toHaveProperty("totalAmount");
      expect(response.body.data[0]).toHaveProperty("createdAt");
      expect(response.body.data[0]).toHaveProperty("updatedAt");
    });

    it("should return empty array when no sales exist", async () => {
      const response = await request(app).get("/sales").expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(0);
    });

    it("should return sales ordered by creation date descending", async () => {
      const sale1 = await Sale.create({
        itemName: "Sale 1",
        amount: 100,
        vatAmount: 7.5,
        totalAmount: 107.5,
      });

      await new Promise((resolve) => setTimeout(resolve, 10));

      const sale2 = await Sale.create({
        itemName: "Sale 2",
        amount: 200,
        vatAmount: 15,
        totalAmount: 215,
      });

      const response = await request(app).get("/sales").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(2);
      expect(response.body.data[0].id).toBe(sale2.id);
      expect(response.body.data[1].id).toBe(sale1.id);
    });
  });

  describe("DELETE /sale", () => {
    it("should delete a sale by id", async () => {
      const sale = await Sale.create({
        itemName: "Test Product",
        amount: 100,
        vatAmount: 7.5,
        totalAmount: 107.5,
      });

      const response = await request(app)
        .delete("/sale")
        .query({ id: sale.id })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe("Sale deleted successfully");

      const deletedSale = await Sale.findByPk(sale.id);
      expect(deletedSale).toBeNull();
    });

    it("should return 404 for non-existent sale", async () => {
      const response = await request(app)
        .delete("/sale")
        .query({ id: 99999 })
        .expect(404);

      expect(response.body.statusCode).toBe(404);
      expect(response.body.message).toBe("Sale not found");
    });

    it("should return 400 for missing id", async () => {
      const response = await request(app).delete("/sale").expect(400);

      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toBe("Sale ID is required");
    });
  });
});

describe("Purchase Controller", () => {
  describe("POST /purchase", () => {
    it("should create a purchase with taxable item", async () => {
      const purchaseData = {
        itemName: "Test Purchase",
        amount: 200,
        taxable: true,
      };

      const response = await request(app)
        .post("/purchase")
        .send(purchaseData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.itemName).toBe(purchaseData.itemName);
      expect(response.body.data.amount).toBe(purchaseData.amount);
      expect(response.body.data.vatAmount).toBeGreaterThan(0);
      expect(response.body.data.totalAmount).toBeGreaterThan(
        purchaseData.amount
      );
    });

    it("should create a purchase with non-taxable item", async () => {
      const purchaseData = {
        itemName: "Test Purchase",
        amount: 200,
        taxable: false,
      };

      const response = await request(app)
        .post("/purchase")
        .send(purchaseData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.vatAmount).toBe(0);
      expect(response.body.data.totalAmount).toBe(purchaseData.amount);
    });

    it("should calculate VAT correctly", async () => {
      const vatRate = getVatRate();
      const purchaseData = {
        itemName: "Test Purchase",
        amount: 200,
        taxable: true,
      };

      const response = await request(app)
        .post("/purchase")
        .send(purchaseData)
        .expect(201);

      const expectedVat = Number(
        (purchaseData.amount * (vatRate / 100)).toFixed(2)
      );
      expect(response.body.data.vatAmount).toBe(expectedVat);
      expect(response.body.data.totalAmount).toBe(
        purchaseData.amount + expectedVat
      );
    });

    it("should return validation error for missing itemName", async () => {
      const purchaseData = {
        amount: 200,
        taxable: true,
      };

      const response = await request(app)
        .post("/purchase")
        .send(purchaseData)
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });

    it("should return validation error for invalid amount", async () => {
      const purchaseData = {
        itemName: "Test Purchase",
        amount: -200,
        taxable: true,
      };

      const response = await request(app)
        .post("/purchase")
        .send(purchaseData)
        .expect(400);

      expect(response.body.statusCode).toBe(400);
    });
  });

  describe("GET /purchases", () => {
    it("should get all purchases", async () => {
      await Purchase.create({
        itemName: "Purchase 1",
        amount: 100,
        vatAmount: 7.5,
        totalAmount: 107.5,
      });

      await Purchase.create({
        itemName: "Purchase 2",
        amount: 200,
        vatAmount: 15,
        totalAmount: 215,
      });

      const response = await request(app).get("/purchases").expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(2);
      expect(response.body.data[0]).toHaveProperty("id");
      expect(response.body.data[0]).toHaveProperty("itemName");
      expect(response.body.data[0]).toHaveProperty("amount");
      expect(response.body.data[0]).toHaveProperty("vatAmount");
      expect(response.body.data[0]).toHaveProperty("totalAmount");
      expect(response.body.data[0]).toHaveProperty("createdAt");
      expect(response.body.data[0]).toHaveProperty("updatedAt");
    });

    it("should return empty array when no purchases exist", async () => {
      const response = await request(app).get("/purchases").expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(0);
    });

    it("should return purchases ordered by creation date descending", async () => {
      const purchase1 = await Purchase.create({
        itemName: "Purchase 1",
        amount: 100,
        vatAmount: 7.5,
        totalAmount: 107.5,
      });

      await new Promise((resolve) => setTimeout(resolve, 10));

      const purchase2 = await Purchase.create({
        itemName: "Purchase 2",
        amount: 200,
        vatAmount: 15,
        totalAmount: 215,
      });

      const response = await request(app).get("/purchases").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(2);
      expect(response.body.data[0].id).toBe(purchase2.id);
      expect(response.body.data[1].id).toBe(purchase1.id);
    });
  });

  describe("DELETE /purchase", () => {
    it("should delete a purchase by id", async () => {
      const purchase = await Purchase.create({
        itemName: "Test Purchase",
        amount: 200,
        vatAmount: 15,
        totalAmount: 215,
      });

      const response = await request(app)
        .delete("/purchase")
        .query({ id: purchase.id })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe("Purchase deleted successfully");

      const deletedPurchase = await Purchase.findByPk(purchase.id);
      expect(deletedPurchase).toBeNull();
    });

    it("should return 404 for non-existent purchase", async () => {
      const response = await request(app)
        .delete("/purchase")
        .query({ id: 99999 })
        .expect(404);

      expect(response.body.statusCode).toBe(404);
      expect(response.body.message).toBe("Purchase not found");
    });

    it("should return 400 for missing id", async () => {
      const response = await request(app).delete("/purchase").expect(400);

      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toBe("Purchase ID is required");
    });
  });
});

describe("Account Summary Controller", () => {
  describe("GET /account", () => {
    it("should return account summary with correct tax calculations", async () => {
      const vatRate = getVatRate();

      // Create sales (output tax)
      await Sale.create({
        itemName: "Sale 1",
        amount: 100,
        vatAmount: Number((100 * (vatRate / 100)).toFixed(2)),
        totalAmount: Number((100 + 100 * (vatRate / 100)).toFixed(2)),
      });

      await Sale.create({
        itemName: "Sale 2",
        amount: 200,
        vatAmount: Number((200 * (vatRate / 100)).toFixed(2)),
        totalAmount: Number((200 + 200 * (vatRate / 100)).toFixed(2)),
      });

      // Create purchases (input tax)
      await Purchase.create({
        itemName: "Purchase 1",
        amount: 50,
        vatAmount: Number((50 * (vatRate / 100)).toFixed(2)),
        totalAmount: Number((50 + 50 * (vatRate / 100)).toFixed(2)),
      });

      const response = await request(app).get("/account").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.salesCount).toBe(2);
      expect(response.body.data.purchasesCount).toBe(1);
      expect(response.body.data.outputTax).toBeGreaterThan(0);
      expect(response.body.data.inputTax).toBeGreaterThan(0);
      expect(response.body.data.payableTax).toBe(
        response.body.data.outputTax - response.body.data.inputTax
      );
    });

    it("should return zero values when no records exist", async () => {
      const response = await request(app).get("/account").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.salesCount).toBe(0);
      expect(response.body.data.purchasesCount).toBe(0);
      expect(response.body.data.outputTax).toBe(0);
      expect(response.body.data.inputTax).toBe(0);
      expect(response.body.data.payableTax).toBe(0);
    });

    it("should calculate payable tax correctly (output - input)", async () => {
      const vatRate = getVatRate();

      await Sale.create({
        itemName: "Sale",
        amount: 1000,
        vatAmount: Number((1000 * (vatRate / 100)).toFixed(2)),
        totalAmount: Number((1000 + 1000 * (vatRate / 100)).toFixed(2)),
      });

      await Purchase.create({
        itemName: "Purchase",
        amount: 500,
        vatAmount: Number((500 * (vatRate / 100)).toFixed(2)),
        totalAmount: Number((500 + 500 * (vatRate / 100)).toFixed(2)),
      });

      const response = await request(app).get("/account").expect(200);

      const expectedOutputTax = Number((1000 * (vatRate / 100)).toFixed(2));
      const expectedInputTax = Number((500 * (vatRate / 100)).toFixed(2));
      const expectedPayableTax = Number(
        (expectedOutputTax - expectedInputTax).toFixed(2)
      );

      expect(response.body.data.outputTax).toBe(expectedOutputTax);
      expect(response.body.data.inputTax).toBe(expectedInputTax);
      expect(response.body.data.payableTax).toBe(expectedPayableTax);
    });
  });
});

describe("Reset Database Controller", () => {
  describe("GET /reset", () => {
    it("should reset the database and remove all records", async () => {
      // Create some records
      await Sale.create({
        itemName: "Sale",
        amount: 100,
        vatAmount: 7.5,
        totalAmount: 107.5,
      });

      await Purchase.create({
        itemName: "Purchase",
        amount: 200,
        vatAmount: 15,
        totalAmount: 215,
      });

      // Verify records exist
      const salesBefore = await Sale.count();
      const purchasesBefore = await Purchase.count();
      expect(salesBefore).toBe(1);
      expect(purchasesBefore).toBe(1);

      // Reset database
      const response = await request(app).get("/reset").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe("Database reset successfully");

      // Verify records are deleted
      const salesAfter = await Sale.count();
      const purchasesAfter = await Purchase.count();
      expect(salesAfter).toBe(0);
      expect(purchasesAfter).toBe(0);
    });

    it("should handle reset when database is already empty", async () => {
      const response = await request(app).get("/reset").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe("Database reset successfully");
    });
  });
});
