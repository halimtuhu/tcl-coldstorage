import { prisma } from "@/lib/prisma";
import { productRepository, IProductRepository } from "@/repositories/product.repository";
import { locationRepository, ILocationRepository } from "@/repositories/location.repository";
import { ServiceResult } from "./warehouse.service";

export interface IStockService {
  listStoredStock(warehouseId: string): Promise<ServiceResult>;
  takeStock(productId: string, amount: number): Promise<ServiceResult>;
}

export class StockService implements IStockService {
  constructor(
    private productRepo: IProductRepository,
    private locationRepo: ILocationRepository
  ) {}

  async listStoredStock(warehouseId: string): Promise<ServiceResult> {
    try {
      const products = await this.productRepo.findStoredProducts(warehouseId);
      return {
        success: true,
        message: "Stored stock retrieved successfully",
        data: products,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Failed to retrieve stock",
      };
    }
  }

  async takeStock(productId: string, amount: number): Promise<ServiceResult> {
    try {
      // Validate input
      if (amount <= 0) {
        return {
          success: false,
          message: "Jumlah yang diambil harus lebih dari 0",
        };
      }

      // Get product with location
      const product = await prisma.product.findUnique({
        where: { id: productId },
        include: { location: true },
      });

      if (!product) {
        return {
          success: false,
          message: "Produk tidak ditemukan",
        };
      }

      // Check if product is expired
      if (product.expiredDate && new Date(product.expiredDate) < new Date()) {
        return {
          success: false,
          message: "Tidak dapat mengambil produk yang sudah expired",
        };
      }

      // Check if amount is valid
      if (amount > product.quantity) {
        return {
          success: false,
          message: `Jumlah melebihi stok tersedia. Stok tersedia: ${product.quantity}`,
        };
      }

      // Calculate new quantity
      const newQuantity = product.quantity - amount;

      // Use transaction for data consistency
      await prisma.$transaction(async (tx) => {
        // Update product quantity
        await tx.product.update({
          where: { id: productId },
          data: { quantity: newQuantity },
        });

        // If stock is empty, mark location as empty
        if (newQuantity === 0 && product.locationId) {
          await tx.location.update({
            where: { id: product.locationId },
            data: { isOccupied: false },
          });

          // Also clear locationId from product
          await tx.product.update({
            where: { id: productId },
            data: { locationId: null },
          });
        }
      });

      return {
        success: true,
        message: newQuantity === 0
          ? `Stok berhasil diambil. Produk habis, lokasi ${product.location?.code} telah dikosongkan.`
          : `Stok berhasil diambil. Sisa stok: ${newQuantity}`,
        data: { remaining: newQuantity },
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengambil stok",
      };
    }
  }
}

// Default instance
export const stockService = new StockService(productRepository, locationRepository);
