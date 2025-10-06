import { warehouseRepository, IWarehouseRepository } from "@/repositories/warehouse.repository";
import { CreateWarehouseInput, UpdateWarehouseInput } from "@/domain/entities/warehouse.entity";

export interface ServiceResult<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export class WarehouseService {
  constructor(private warehouseRepo: IWarehouseRepository) {}

  async create(input: CreateWarehouseInput): Promise<ServiceResult> {
    try {
      const warehouse = await this.warehouseRepo.create(input);
      return {
        success: true,
        message: "Warehouse berhasil dibuat",
        data: warehouse,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal membuat warehouse",
      };
    }
  }

  async getById(id: string): Promise<ServiceResult> {
    try {
      const warehouse = await this.warehouseRepo.findById(id);
      if (!warehouse) {
        return { success: false, message: "Warehouse tidak ditemukan" };
      }
      return {
        success: true,
        message: "Warehouse ditemukan",
        data: warehouse,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengambil warehouse",
      };
    }
  }

  async getAll(): Promise<ServiceResult> {
    try {
      const warehouses = await this.warehouseRepo.findAll();
      return {
        success: true,
        message: "Berhasil mengambil semua warehouse",
        data: warehouses,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengambil warehouse",
      };
    }
  }

  async update(id: string, input: UpdateWarehouseInput): Promise<ServiceResult> {
    try {
      const existing = await this.warehouseRepo.findById(id);
      if (!existing) {
        return { success: false, message: "Warehouse tidak ditemukan" };
      }

      const warehouse = await this.warehouseRepo.update(id, input);
      return {
        success: true,
        message: "Warehouse berhasil diupdate",
        data: warehouse,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal mengupdate warehouse",
      };
    }
  }

  async delete(id: string): Promise<ServiceResult> {
    try {
      const existing = await this.warehouseRepo.findById(id);
      if (!existing) {
        return { success: false, message: "Warehouse tidak ditemukan" };
      }

      await this.warehouseRepo.delete(id);
      return {
        success: true,
        message: "Warehouse berhasil dihapus",
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Gagal menghapus warehouse",
      };
    }
  }
}

export const warehouseService = new WarehouseService(warehouseRepository);
