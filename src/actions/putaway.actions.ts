"use server";

import { putawayService } from "@/services/putaway.service";

export async function getPlannedProductsAction(warehouseId: string) {
  try {
    const result = await putawayService.listPlannedProducts(warehouseId);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to get planned products";
    return {
      success: false,
      message,
    };
  }
}

export async function confirmPutawayAction(productId: string) {
  try {
    const result = await putawayService.confirmPutaway(productId);
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to confirm putaway";
    return {
      success: false,
      message,
    };
  }
}
