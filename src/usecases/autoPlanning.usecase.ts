import { AVAILABLE_LOCATIONS } from "@/domain/value-objects/location";
import { Location } from "@/domain/entities/location.entity";

/**
 * Auto-planning untuk menentukan lokasi kosong berdasarkan lokasi yang sudah terisi
 * @param existingLocations - Array lokasi yang sudah terpakai
 * @returns Lokasi kosong pertama yang tersedia, atau empty string jika semua penuh
 * @deprecated Use chooseFirstAvailableLocation instead
 */
export function autoPlanLocation(existingLocations: string[]): string {
  return AVAILABLE_LOCATIONS.find((loc) => !existingLocations.includes(loc)) ?? "";
}

/**
 * Mendapatkan semua lokasi yang tersedia (belum terpakai)
 * @param existingLocations - Array lokasi yang sudah terpakai
 * @returns Array lokasi yang masih kosong
 * @deprecated Use chooseFirstAvailableLocation instead
 */
export function getAvailableLocations(existingLocations: string[]): string[] {
  return AVAILABLE_LOCATIONS.filter((loc) => !existingLocations.includes(loc));
}

/**
 * Pilih lokasi kosong pertama (FIFO) dari daftar lokasi tersedia.
 * FIFO strategy: Ambil yang paling awal berdasarkan urutan createdAt.
 *
 * @param locations - Array of available locations sorted by creation time
 * @returns First available location or null if none available
 */
export function chooseFirstAvailableLocation(
  locations: Location[]
): Location | null {
  if (locations.length === 0) {
    return null;
  }

  // FIFO: ambil yang paling awal (sudah disortir di repository)
  return locations[0];
}

/**
 * Validate if a location can be assigned to a product
 *
 * @param location - Location to validate
 * @returns true if location is available for assignment
 */
export function validateLocationAvailability(location: Location | null): boolean {
  if (!location) {
    return false;
  }

  return !location.isOccupied;
}
