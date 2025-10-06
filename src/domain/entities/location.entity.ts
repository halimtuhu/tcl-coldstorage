export interface Location {
  id?: string;
  code: string;
  warehouseId: string;
  isOccupied?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
