"use server";

import { autoPlanningService } from "@/services/autoPlanning.service";

export async function runAutoPlanningAction(warehouseId: string) {
  try {
    if (!warehouseId) {
      return {
        success: false,
        message: "Warehouse ID is required",
      };
    }

    const result = await autoPlanningService.run(warehouseId);

    return {
      success: result.success,
      message: result.message,
      data: { updated: result.updated },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to run auto-planning";
    return {
      success: false,
      message,
    };
  }
}
