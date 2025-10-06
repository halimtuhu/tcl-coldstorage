import { locationRepository, ILocationRepository } from "@/repositories/location.repository";
import { Location } from "@/domain/entities/location.entity";

export interface ILocationService {
  list(warehouseId: string): Promise<Location[]>;
  create(input: Location): Promise<Location>;
  findById(id: string): Promise<Location | null>;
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
}

// Default instance
export const locationService = new LocationService(locationRepository);
