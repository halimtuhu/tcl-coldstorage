import { prisma } from "@/lib/prisma";
import { productRepository, IProductRepository } from "@/repositories/product.repository";
import { ServiceResult } from "./warehouse.service";

export interface IPutawayService {
  listPlannedProducts(warehouseId: string): Promise<ServiceResult>;
  confirmPutaway(productId: string): Promise<ServiceResult>;
}

export class PutawayService implements IPutawayService {
  constructor(private productRepo: IProductRepository) {}

  async listPlannedProducts(warehouseId: string): Promise<ServiceResult> {
    try {
      const products = await prisma.product.findMany({
        where: {
          warehouseId,
          status: "PLANNED",
          locationId: { not: null },
        },
        include: {
          location: {
            select: {
              code: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return {
        success: true,
        message: "Berhasil mengambil daftar produk untuk put-away",
        data: products,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengambil daftar produk",
      };
    }
  }

  async confirmPutaway(productId: string): Promise<ServiceResult> {
    try {
      const product = await this.productRepo.findById(productId);

      if (!product) {
        return { success: false, message: "Produk tidak ditemukan" };
      }

      if (!product.locationId) {
        return { success: false, message: "Produk belum memiliki lokasi" };
      }

      if (product.status !== "PLANNED") {
        return {
          success: false,
          message: `Produk tidak bisa di-putaway. Status: ${product.status}`,
        };
      }

      // Update status to STORED
      await this.productRepo.update(productId, { status: "STORED" });

      return {
        success: true,
        message: "Produk berhasil dikonfirmasi disimpan (put-away)",
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal konfirmasi put-away",
      };
    }
  }
}

// Default instance
export const putawayService = new PutawayService(productRepository);
