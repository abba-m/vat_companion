import { Request, Response } from "express";
import { Sale, Purchase } from "../models";
import { SuccessResponse, ErrorResponse } from "../utils";
import { getVatRate } from "../config/vat";
import { SaleSchema, PurchaseSchema } from "../interfaces/schema";

const calculateVatAmount = (
  amount: number,
  taxable: boolean,
  vatRate: number
): number => {
  if (!taxable) return 0;
  return Number((amount * (vatRate / 100)).toFixed(2));
};

const calculateTotalAmount = (amount: number, vatAmount: number): number => {
  return Number((amount + vatAmount).toFixed(2));
};

export const getSales = async (req: Request, res: Response) => {
  try {
    const sales = await Sale.findAll({
      order: [["createdAt", "DESC"]],
    });

    const formattedSales = sales.map((sale) => ({
      id: sale.id,
      itemName: sale.itemName,
      amount: Number(sale.amount),
      vatAmount: Number(sale.vatAmount),
      totalAmount: Number(sale.totalAmount),
      createdAt: sale.createdAt,
      updatedAt: sale.updatedAt,
    }));

    const response = new SuccessResponse(formattedSales);
    return res.status(200).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to fetch sales",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};

export const addSale = async (req: Request, res: Response) => {
  try {
    const validatedData = SaleSchema.parse(req.body);
    const { itemName, amount, taxable } = validatedData;
    const vatRate = getVatRate();
    const vatAmount = calculateVatAmount(amount, taxable, vatRate);
    const totalAmount = calculateTotalAmount(amount, vatAmount);

    const sale = await Sale.create({
      itemName,
      amount,
      vatAmount,
      totalAmount,
    });

    const response = new SuccessResponse({
      id: sale.id,
      itemName: sale.itemName,
      amount: Number(sale.amount),
      vatAmount: Number(sale.vatAmount),
      totalAmount: Number(sale.totalAmount),
    });

    return res.status(201).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to create sale",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};

export const getPurchases = async (req: Request, res: Response) => {
  try {
    const purchases = await Purchase.findAll({
      order: [["createdAt", "DESC"]],
    });

    const formattedPurchases = purchases.map((purchase) => ({
      id: purchase.id,
      itemName: purchase.itemName,
      amount: Number(purchase.amount),
      vatAmount: Number(purchase.vatAmount),
      totalAmount: Number(purchase.totalAmount),
      createdAt: purchase.createdAt,
      updatedAt: purchase.updatedAt,
    }));

    const response = new SuccessResponse(formattedPurchases);
    return res.status(200).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to fetch purchases",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};

export const addPurchase = async (req: Request, res: Response) => {
  try {
    const validatedData = PurchaseSchema.parse(req.body);
    const { itemName, amount, taxable } = validatedData;
    const vatRate = getVatRate();
    const vatAmount = calculateVatAmount(amount, taxable, vatRate);
    const totalAmount = calculateTotalAmount(amount, vatAmount);

    const purchase = await Purchase.create({
      itemName,
      amount,
      vatAmount,
      totalAmount,
    });

    const response = new SuccessResponse({
      id: purchase.id,
      itemName: purchase.itemName,
      amount: Number(purchase.amount),
      vatAmount: Number(purchase.vatAmount),
      totalAmount: Number(purchase.totalAmount),
    });

    return res.status(201).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to create purchase",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};

export const deleteSale = async (req: Request, res: Response) => {
  try {
    const { id } = req.query;

    if (!id) {
      const errorResponse = new ErrorResponse("Sale ID is required").setStatus(
        400
      );
      return res.status(errorResponse.status).json(errorResponse.toJSON());
    }

    const sale = await Sale.findByPk(Number(id));

    if (!sale) {
      const errorResponse = new ErrorResponse("Sale not found").setStatus(404);
      return res.status(errorResponse.status).json(errorResponse.toJSON());
    }

    await sale.destroy();

    const response = new SuccessResponse({
      message: "Sale deleted successfully",
    });
    return res.status(200).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to delete sale",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};

export const deletePurchase = async (req: Request, res: Response) => {
  try {
    const { id } = req.query;

    if (!id) {
      const errorResponse = new ErrorResponse(
        "Purchase ID is required"
      ).setStatus(400);
      return res.status(errorResponse.status).json(errorResponse.toJSON());
    }

    const purchase = await Purchase.findByPk(Number(id));

    if (!purchase) {
      const errorResponse = new ErrorResponse("Purchase not found").setStatus(
        404
      );
      return res.status(errorResponse.status).json(errorResponse.toJSON());
    }

    await purchase.destroy();

    const response = new SuccessResponse({
      message: "Purchase deleted successfully",
    });
    return res.status(200).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to delete purchase",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};

export const getAccountSummary = async (req: Request, res: Response) => {
  try {
    const sales = await Sale.findAll();
    const purchases = await Purchase.findAll();

    const outputTax = sales.reduce(
      (sum, sale) => sum + Number(sale.vatAmount),
      0
    );
    const inputTax = purchases.reduce(
      (sum, purchase) => sum + Number(purchase.vatAmount),
      0
    );
    const payableTax = Number((outputTax - inputTax).toFixed(2));

    const response = new SuccessResponse({
      outputTax: Number(outputTax.toFixed(2)),
      inputTax: Number(inputTax.toFixed(2)),
      payableTax,
      salesCount: sales.length,
      purchasesCount: purchases.length,
    });

    return res.status(200).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to get account summary",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};

export const resetDatabase = async (req: Request, res: Response) => {
  try {
    await Sale.destroy({ where: {}, truncate: true });
    await Purchase.destroy({ where: {}, truncate: true });

    const response = new SuccessResponse({
      message: "Database reset successfully",
    });
    return res.status(200).json(response.toJSON());
  } catch (error: any) {
    const errorResponse = new ErrorResponse(
      "Failed to reset database",
      error.message
    ).setStatus(500);
    return res.status(errorResponse.status).json(errorResponse.toJSON());
  }
};
