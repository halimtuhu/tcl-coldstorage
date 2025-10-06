import { AVAILABLE_LOCATIONS } from "@/domain/value-objects/location";

/**
 * Auto-planning untuk menentukan lokasi kosong berdasarkan lokasi yang sudah terisi
 * @param existingLocations - Array lokasi yang sudah terpakai
 * @returns Lokasi kosong pertama yang tersedia, atau empty string jika semua penuh
 */
export function autoPlanLocation(existingLocations: string[]): string {
  return AVAILABLE_LOCATIONS.find((loc) => !existingLocations.includes(loc)) ?? "";
}

/**
 * Mendapatkan semua lokasi yang tersedia (belum terpakai)
 * @param existingLocations - Array lokasi yang sudah terpakai
 * @returns Array lokasi yang masih kosong
 */
export function getAvailableLocations(existingLocations: string[]): string[] {
  return AVAILABLE_LOCATIONS.filter((loc) => !existingLocations.includes(loc));
}
