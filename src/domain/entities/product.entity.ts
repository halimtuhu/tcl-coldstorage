export type ProductStatus = "RECEIVED" | "PLANNED" | "STORED";

export interface ProductEntity {
  id: string;
  warehouseId: string;
  name: string;
  quantity: number;
  locationId: string | null;
  location?: {
    code: string;
  } | null;
  status: ProductStatus;
  expiredDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  warehouseId: string;
  name: string;
  quantity: number;
  expiredDate?: Date;
}

export interface UpdateProductInput {
  name?: string;
  quantity?: number;
  locationId?: string | null;
  status?: ProductStatus;
  expiredDate?: Date | null;
}
