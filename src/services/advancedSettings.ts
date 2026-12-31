import { apiRequest } from "./api";

export interface ResetSalesResult {
  success: boolean;
  deleted: {
    transactions: number;
    recoveries: number;
    customers: number;
    customer_products: number;
  };
}

export async function resetSales(): Promise<ResetSalesResult> {
  return apiRequest<ResetSalesResult>("/advanced-settings/reset-sales", {
    method: "DELETE",
  });
}
