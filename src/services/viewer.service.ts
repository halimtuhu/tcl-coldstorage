import { prisma } from "@/lib/prisma";
import { ServiceResult } from "./warehouse.service";

export interface IViewerService {
  listStock(warehouseId: string): Promise<ServiceResult>;
}

export class ViewerService implements IViewerService {
  async listStock(warehouseId: string): Promise<ServiceResult> {
    try {
      const products = await prisma.product.findMany({
        where: { warehouseId },
        include: {
          location: {
            select: {
              code: true,
            },
          },
        },
        orderBy: { expiredDate: "asc" },
      });

      return {
        success: true,
        message: "Stock retrieved successfully",
        data: products,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Failed to retrieve stock",
      };
    }
  }
}

// Default instance
export const viewerService = new ViewerService();
