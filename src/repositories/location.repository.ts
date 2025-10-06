import { prisma } from "@/lib/prisma";
import { Location } from "@/domain/entities/location.entity";

export interface ILocationRepository {
  findAvailable(warehouseId: string): Promise<Location[]>;
  markOccupied(locationId: string): Promise<Location>;
  markEmpty(locationId: string): Promise<Location>;
  create(data: Location): Promise<Location>;
  findAllByWarehouse(warehouseId: string): Promise<Location[]>;
  findById(id: string): Promise<Location | null>;
  findProductsByLocation(locationId: string): Promise<any[]>;
}

export const locationRepository: ILocationRepository = {
  findAvailable: async (warehouseId: string) => {
    return prisma.location.findMany({
      where: { warehouseId, isOccupied: false },
      orderBy: { createdAt: "asc" },
    });
  },

  markOccupied: async (locationId: string) => {
    return prisma.location.update({
      where: { id: locationId },
      data: { isOccupied: true },
    });
  },

  markEmpty: async (locationId: string) => {
    return prisma.location.update({
      where: { id: locationId },
      data: { isOccupied: false },
    });
  },

  create: async (data: Location) => {
    return prisma.location.create({
      data: {
        code: data.code,
        warehouseId: data.warehouseId,
        isOccupied: data.isOccupied ?? false,
      },
    });
  },

  findAllByWarehouse: async (warehouseId: string) => {
    return prisma.location.findMany({
      where: { warehouseId },
      orderBy: { code: "asc" },
      include: {
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  },

  findById: async (id: string) => {
    return prisma.location.findUnique({
      where: { id },
    });
  },

  findProductsByLocation: async (locationId: string) => {
    return prisma.product.findMany({
      where: { locationId },
    });
  },
};
