import { ProductEntity } from "@/domain/entities/product.entity";

/**
 * Cek apakah produk sudah expired
 * @param product - Product entity
 * @returns true jika produk sudah expired
 */
export function isExpired(product: ProductEntity): boolean {
  if (!product.expiredDate) return false;
  return new Date(product.expiredDate) < new Date();
}

/**
 * Validasi apakah stok bisa diambil
 * @param product - Product entity
 * @returns Error message jika tidak bisa diambil, null jika bisa
 */
export function canTakeStock(product: ProductEntity): string | null {
  if (product.quantity <= 0) {
    return "Stok kosong";
  }

  if (isExpired(product)) {
    return "Produk sudah expired";
  }

  if (!product.locationId) {
    return "Produk belum di-putaway";
  }

  return null;
}

/**
 * Hitung stok setelah diambil
 * @param currentQuantity - Jumlah stok saat ini
 * @param takeQuantity - Jumlah yang akan diambil
 * @returns New quantity atau throw error jika tidak valid
 */
export function calculateStockAfterTake(
  currentQuantity: number,
  takeQuantity: number
): number {
  if (takeQuantity <= 0) {
    throw new Error("Jumlah yang diambil harus lebih dari 0");
  }

  if (takeQuantity > currentQuantity) {
    throw new Error("Jumlah yang diambil melebihi stok tersedia");
  }

  return currentQuantity - takeQuantity;
}

/**
 * Implementasi FIFO - sort produk berdasarkan expiredDate dan createdAt
 * @param products - Array of products
 * @returns Sorted products (FIFO)
 */
export function sortByFIFO(products: ProductEntity[]): ProductEntity[] {
  return [...products].sort((a, b) => {
    // Prioritas produk dengan expiredDate lebih awal
    if (a.expiredDate && b.expiredDate) {
      return new Date(a.expiredDate).getTime() - new Date(b.expiredDate).getTime();
    }

    // Produk dengan expiredDate didahulukan
    if (a.expiredDate && !b.expiredDate) return -1;
    if (!a.expiredDate && b.expiredDate) return 1;

    // Jika sama-sama tidak ada expiredDate, sort by createdAt (yang lebih lama duluan)
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}
