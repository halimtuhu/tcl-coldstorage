import { ProductEntity } from "@/domain/entities/product.entity";

/**
 * Validasi apakah produk bisa di-putaway
 * @param product - Product entity
 * @returns true jika produk belum punya lokasi (location === null)
 */
export function canPutaway(product: ProductEntity): boolean {
  return product.location === null;
}

/**
 * Validasi lokasi untuk putaway
 * @param location - Lokasi yang akan digunakan
 * @param occupiedLocations - Array lokasi yang sudah terpakai
 * @returns Error message jika tidak valid, null jika valid
 */
export function validatePutawayLocation(
  location: string,
  occupiedLocations: string[]
): string | null {
  if (!location || location.trim() === "") {
    return "Lokasi tidak boleh kosong";
  }

  if (occupiedLocations.includes(location)) {
    return `Lokasi ${location} sudah terpakai`;
  }

  return null;
}
