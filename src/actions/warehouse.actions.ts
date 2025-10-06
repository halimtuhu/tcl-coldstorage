"use server";

import { warehouseService } from "@/services/warehouse.service";
import { CreateWarehouseInput, UpdateWarehouseInput } from "@/domain/entities/warehouse.entity";

export async function createWarehouse(input: CreateWarehouseInput) {
  return await warehouseService.create(input);
}

export async function getWarehouseById(id: string) {
  return await warehouseService.getById(id);
}

export async function getAllWarehouses() {
  return await warehouseService.getAll();
}

export async function updateWarehouse(id: string, input: UpdateWarehouseInput) {
  return await warehouseService.update(id, input);
}

export async function deleteWarehouse(id: string) {
  return await warehouseService.delete(id);
}
