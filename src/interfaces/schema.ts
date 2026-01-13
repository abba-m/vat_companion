import { z } from "zod";

export const SaleSchema = z.object({
  itemName: z.string().min(1),
  amount: z.number().positive(),
  taxable: z.boolean().default(true),
});

export const PurchaseSchema = z.object({
  itemName: z.string().min(1),
  amount: z.number().positive(),
  taxable: z.boolean().default(true),
});
