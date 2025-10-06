import { locationRepository, ILocationRepository } from "@/repositories/location.repository";
import { Location } from "@/domain/entities/location.entity";

export interface ILocationService {
  list(warehouseId: string): Promise<Location[]>;
  create(input: Location): Promise<Location>;
  findById(id: string): Promise<Location | null>;
  updateStatus(id: string, isOccupied: boolean): Promise<Location>;
}

export class LocationService implements ILocationService {
  constructor(private locationRepo: ILocationRepository) {}

  async list(warehouseId: string): Promise<Location[]> {
    return this.locationRepo.findAllByWarehouse(warehouseId);
  }

  async create(input: Location): Promise<Location> {
    if (!input.code) {
      throw new Error("Location code is required");
    }
    if (!input.warehouseId) {
      throw new Error("Warehouse ID is required");
    }

    return this.locationRepo.create({
      code: input.code.toUpperCase(),
      warehouseId: input.warehouseId,
      isOccupied: false,
    });
  }

  async findById(id: string): Promise<Location | null> {
    return this.locationRepo.findById(id);
  }

  async updateStatus(id: string, isOccupied: boolean): Promise<Location> {
    const location = await this.locationRepo.findById(id);

    if (!location) {
      throw new Error("Location not found");
    }

    // Check if location has product
    const hasProduct = await this.checkLocationHasProduct(id);

    // Validation rules:
    // - Can only mark as available if NO product is connected
    // - Can only mark as occupied if a product IS connected
    if (!isOccupied && hasProduct) {
      throw new Error("Cannot mark as available: location has a product assigned");
    }

    if (isOccupied && !hasProduct) {
      throw new Error("Cannot mark as occupied: no product is assigned to this location");
    }

    if (isOccupied) {
      return this.locationRepo.markOccupied(id);
    } else {
      return this.locationRepo.markEmpty(id);
    }
  }

  private async checkLocationHasProduct(locationId: string): Promise<boolean> {
    const products = await this.locationRepo.findProductsByLocation(locationId);
    return products.length > 0;
  }
}

// Default instance
export const locationService = new LocationService(locationRepository);
