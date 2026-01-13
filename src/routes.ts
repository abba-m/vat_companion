import { Router } from "express";
import { PurchaseSchema, SaleSchema } from "./interfaces/schema";
import { validateRequest } from "./utils";
import {
  getSales,
  addSale,
  getPurchases,
  addPurchase,
  deleteSale,
  deletePurchase,
  getAccountSummary,
  resetDatabase,
} from "./controllers/controller";

const router = Router();

router.get("/sales", getSales);
router.post("/sale", validateRequest(SaleSchema), addSale);

router.get("/purchases", getPurchases);
router.post("/purchase", validateRequest(PurchaseSchema), addPurchase);

router.delete("/sale", deleteSale);

router.delete("/purchase", deletePurchase);

router.get("/account", getAccountSummary);

router.get("/reset", resetDatabase);

export default router;
