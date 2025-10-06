export interface WarehouseEntity {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWarehouseInput {
  name: string;
}

export interface UpdateWarehouseInput {
  name?: string;
}
