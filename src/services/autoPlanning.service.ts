import { prisma } from "@/lib/prisma";
import { locationRepository, ILocationRepository } from "@/repositories/location.repository";
import { chooseFirstAvailableLocation } from "@/usecases/autoPlanning.usecase";

export interface IAutoPlanningService {
  run(warehouseId: string): Promise<{ success: boolean; message: string; updated: number }>;
}

export class AutoPlanningService implements IAutoPlanningService {
  constructor(private locationRepo: ILocationRepository) {}

  async run(warehouseId: string): Promise<{ success: boolean; message: string; updated: number }> {
    // Find all products without location assignment
    const unplanned = await prisma.product.findMany({
      where: { warehouseId, locationId: null },
      orderBy: { createdAt: "asc" },
    });

    if (unplanned.length === 0) {
      return {
        success: true,
        message: "No unplanned products found",
        updated: 0,
      };
    }

    let assignedCount = 0;

    // Assign locations to products using FIFO strategy
    for (const product of unplanned) {
      const available = await this.locationRepo.findAvailable(warehouseId);
      const nextLocation = chooseFirstAvailableLocation(available);

      if (!nextLocation || !nextLocation.id) {
        // No more available locations
        break;
      }

      // Use transaction to ensure data consistency
      await prisma.$transaction([
        prisma.product.update({
          where: { id: product.id },
          data: { locationId: nextLocation.id },
        }),
        prisma.location.update({
          where: { id: nextLocation.id },
          data: { isOccupied: true },
        }),
      ]);

      assignedCount++;
    }

    const remainingCount = unplanned.length - assignedCount;

    return {
      success: true,
      message: remainingCount > 0
        ? `Assigned ${assignedCount} products. ${remainingCount} products remain unassigned (insufficient locations).`
        : `Successfully assigned all ${assignedCount} products to available locations.`,
      updated: assignedCount,
    };
  }
}

// Default instance
export const autoPlanningService = new AutoPlanningService(locationRepository);
