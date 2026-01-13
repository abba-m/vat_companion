import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export interface Sale {
  id: number;
  itemName: string;
  amount: number;
  vatAmount: number;
  totalAmount: number;
}

export interface Purchase {
  id: number;
  itemName: string;
  amount: number;
  vatAmount: number;
  totalAmount: number;
}

export interface SaleRequest {
  itemName: string;
  amount: number;
  taxable: boolean;
}

export interface PurchaseRequest {
  itemName: string;
  amount: number;
  taxable: boolean;
}

export interface AccountSummary {
  outputTax: number;
  inputTax: number;
  payableTax: number;
  salesCount: number;
  purchasesCount: number;
}

export const saleApi = {
  getAll: () => api.get<{ success: boolean; data: Sale[] }>("/sales"),
  create: (data: SaleRequest) =>
    api.post<{ success: boolean; data: Sale }>("/sale", data),
  delete: (id: number) =>
    api.delete<{ success: boolean; data: { message: string } }>("/sale", {
      params: { id },
    }),
};

export const purchaseApi = {
  getAll: () => api.get<{ success: boolean; data: Purchase[] }>("/purchases"),
  create: (data: PurchaseRequest) =>
    api.post<{ success: boolean; data: Purchase }>("/purchase", data),
  delete: (id: number) =>
    api.delete<{ success: boolean; data: { message: string } }>("/purchase", {
      params: { id },
    }),
};

export const accountApi = {
  getSummary: () =>
    api.get<{ success: boolean; data: AccountSummary }>("/account"),
  reset: () =>
    api.get<{ success: boolean; data: { message: string } }>("/reset"),
};

export default api;
