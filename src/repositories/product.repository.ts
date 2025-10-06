import { prisma } from "@/lib/prisma";
import { CreateProductInput, UpdateProductInput, ProductEntity } from "@/domain/entities/product.entity";

export interface IProductRepository {
  create(input: CreateProductInput): Promise<ProductEntity>;
  findById(id: string): Promise<ProductEntity | null>;
  findByWarehouseId(warehouseId: string): Promise<ProductEntity[]>;
  findOccupiedLocations(warehouseId: string): Promise<string[]>;
  update(id: string, input: UpdateProductInput): Promise<ProductEntity>;
  delete(id: string): Promise<void>;
}

export class ProductRepository implements IProductRepository {
  async create(input: CreateProductInput): Promise<ProductEntity> {
    return await prisma.product.create({
      data: input,
    });
  }

  async findById(id: string): Promise<ProductEntity | null> {
    return await prisma.product.findUnique({
      where: { id },
    });
  }

  async findByWarehouseId(warehouseId: string): Promise<ProductEntity[]> {
    return await prisma.product.findMany({
      where: { warehouseId },
      orderBy: { createdAt: "asc" },
      include: {
        location: {
          select: {
            code: true,
          },
        },
      },
    });
  }

  async findOccupiedLocations(warehouseId: string): Promise<string[]> {
    const products = await prisma.product.findMany({
      where: {
        warehouseId,
        locationId: { not: null },
      },
      select: { locationId: true },
    });

    return products.map((p) => p.locationId).filter((loc): loc is string => loc !== null);
  }

  async update(id: string, input: UpdateProductInput): Promise<ProductEntity> {
    return await prisma.product.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.product.delete({
      where: { id },
    });
  }
}

export const productRepository = new ProductRepository();
