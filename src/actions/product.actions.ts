"use server";

import { productService } from "@/services/product.service";
import { CreateProductInput, UpdateProductInput } from "@/domain/entities/product.entity";

export async function createProduct(input: CreateProductInput) {
  return await productService.create(input);
}

export async function getProductById(id: string) {
  return await productService.getById(id);
}

export async function getProductsByWarehouseId(warehouseId: string) {
  return await productService.getByWarehouseId(warehouseId);
}

export async function getAutoPlannedLocation(warehouseId: string) {
  return await productService.getAutoPlannedLocation(warehouseId);
}

export async function putawayProduct(productId: string, location: string) {
  return await productService.putaway(productId, location);
}

export async function takeStock(productId: string, quantity: number) {
  return await productService.takeStock(productId, quantity);
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  return await productService.update(id, input);
}

export async function deleteProduct(id: string) {
  return await productService.delete(id);
}
