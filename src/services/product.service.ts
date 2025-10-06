import { productRepository, IProductRepository } from "@/repositories/product.repository";
import { CreateProductInput, UpdateProductInput } from "@/domain/entities/product.entity";
import { autoPlanLocation } from "@/usecases/autoPlanning.usecase";
import { canPutaway, validatePutawayLocation } from "@/usecases/putaway.usecase";
import { canTakeStock, calculateStockAfterTake } from "@/usecases/stockManagement.usecase";
import { ServiceResult } from "./warehouse.service";

export class ProductService {
  constructor(private productRepo: IProductRepository) {}

  async create(input: CreateProductInput): Promise<ServiceResult> {
    try {
      const product = await this.productRepo.create(input);
      return {
        success: true,
        message: "Produk berhasil ditambahkan (receiving)",
        data: product,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal menambahkan produk",
      };
    }
  }

  async getById(id: string): Promise<ServiceResult> {
    try {
      const product = await this.productRepo.findById(id);
      if (!product) {
        return { success: false, message: "Produk tidak ditemukan" };
      }
      return {
        success: true,
        message: "Produk ditemukan",
        data: product,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengambil produk",
      };
    }
  }

  async getByWarehouseId(warehouseId: string): Promise<ServiceResult> {
    try {
      const products = await this.productRepo.findByWarehouseId(warehouseId);
      return {
        success: true,
        message: "Berhasil mengambil produk",
        data: products,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengambil produk",
      };
    }
  }

  async getAutoPlannedLocation(warehouseId: string): Promise<ServiceResult> {
    try {
      const occupiedLocations = await this.productRepo.findOccupiedLocations(warehouseId);
      const suggestedLocation = autoPlanLocation(occupiedLocations);

      if (!suggestedLocation) {
        return {
          success: false,
          message: "Tidak ada lokasi kosong tersedia",
        };
      }

      return {
        success: true,
        message: "Lokasi berhasil direncanakan",
        data: { location: suggestedLocation },
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal merencanakan lokasi",
      };
    }
  }

  async putaway(productId: string, locationId: string): Promise<ServiceResult> {
    try {
      const product = await this.productRepo.findById(productId);

      if (!product) {
        return { success: false, message: "Produk tidak ditemukan" };
      }

      if (!canPutaway(product)) {
        return { success: false, message: "Produk sudah memiliki lokasi" };
      }

      const occupiedLocations = await this.productRepo.findOccupiedLocations(product.warehouseId);
      const validationError = validatePutawayLocation(locationId, occupiedLocations);

      if (validationError) {
        return { success: false, message: validationError };
      }

      const updated = await this.productRepo.update(productId, { locationId });

      return {
        success: true,
        message: "Produk berhasil di-putaway",
        data: updated,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal melakukan putaway",
      };
    }
  }

  async takeStock(productId: string, quantity: number): Promise<ServiceResult> {
    try {
      const product = await this.productRepo.findById(productId);

      if (!product) {
        return { success: false, message: "Produk tidak ditemukan" };
      }

      const validationError = canTakeStock(product);
      if (validationError) {
        return { success: false, message: validationError };
      }

      const newQuantity = calculateStockAfterTake(product.quantity, quantity);
      const updated = await this.productRepo.update(productId, { quantity: newQuantity });

      return {
        success: true,
        message: "Stok berhasil diambil",
        data: updated,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengambil stok",
      };
    }
  }

  async update(id: string, input: UpdateProductInput): Promise<ServiceResult> {
    try {
      const existing = await this.productRepo.findById(id);
      if (!existing) {
        return { success: false, message: "Produk tidak ditemukan" };
      }

      const product = await this.productRepo.update(id, input);
      return {
        success: true,
        message: "Produk berhasil diupdate",
        data: product,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengupdate produk",
      };
    }
  }

  async delete(id: string): Promise<ServiceResult> {
    try {
      const existing = await this.productRepo.findById(id);
      if (!existing) {
        return { success: false, message: "Produk tidak ditemukan" };
      }

      await this.productRepo.delete(id);
      return {
        success: true,
        message: "Produk berhasil dihapus",
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal menghapus produk",
      };
    }
  }
}

export const productService = new ProductService(productRepository);
