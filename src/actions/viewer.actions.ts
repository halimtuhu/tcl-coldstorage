"use server";

import { viewerService } from "@/services/viewer.service";

export async function getViewerStockAction(warehouseId: string) {
  try {
    const result = await viewerService.listStock(warehouseId);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get stock";
    return {
      success: false,
      message,
    };
  }
}
