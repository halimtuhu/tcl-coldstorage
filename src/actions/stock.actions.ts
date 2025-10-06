"use server";

import { stockService } from "@/services/stock.service";

export async function getStoredStockAction(warehouseId: string) {
  try {
    const result = await stockService.listStoredStock(warehouseId);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get stored stock";
    return {
      success: false,
      message,
    };
  }
}

export async function takeStockAction(productId: string, amount: number) {
  try {
    const result = await stockService.takeStock(productId, amount);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to take stock";
    return {
      success: false,
      message,
    };
  }
}
