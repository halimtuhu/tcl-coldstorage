# 🧩 MODULE 6 — AMBIL STOK (MANAGER)

### 🎯 Goal

Manager Gudang dapat:

- Mengambil stok (reduce quantity).
- Dilarang mengambil jika produk sudah **expired**.
- Jika quantity habis, **lokasi dikosongkan** (`isOccupied = false`) dan produk bisa dianggap habis (_closed stock_).

---

## 📁 Files Involved

```
src/
├── app/
│   └── (dashboard)/manager/stock/page.tsx
│
├── actions/stock.actions.ts
├── services/stock.service.ts
├── repositories/product.repository.ts (update)
├── repositories/location.repository.ts (update)
└── prisma/schema.prisma
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Database Update

Sudah cukup dengan field existing:

- `quantity`
- `expiredDate`
- `locationId`
- `status`

Tidak perlu migrasi tambahan, tapi pastikan kolom `expiredDate` sudah terisi dari modul Receiving.

---

### 2️⃣ Repository Update

File: `src/repositories/product.repository.ts`
Tambahkan fungsi-fungsi berikut:

```ts
import { prisma } from "@/lib/prisma";

export const productRepository = {
  // ...
  findStoredProducts: (warehouseId: number) =>
    prisma.product.findMany({
      where: { warehouseId, status: "STORED" },
      include: { location: true },
      orderBy: { expiredDate: "asc" }, // FIFO expired
    }),

  updateQuantity: (productId: number, newQty: number) =>
    prisma.product.update({
      where: { id: productId },
      data: { quantity: newQty },
    }),
};
```

---

### 3️⃣ Service

File: `src/services/stock.service.ts`

```ts
import { prisma } from "@/lib/prisma";
import { productRepository } from "@/repositories/product.repository";
import { locationRepository } from "@/repositories/location.repository";

export const stockService = {
  async list(warehouseId: number) {
    return productRepository.findStoredProducts(warehouseId);
  },

  async takeStock(productId: number, amount: number) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { location: true },
    });
    if (!product) throw new Error("Product not found");
    if (new Date(product.expiredDate) < new Date())
      throw new Error("Cannot take expired product");
    if (amount <= 0) throw new Error("Invalid amount");
    if (amount > product.quantity) throw new Error("Not enough stock");

    const newQty = product.quantity - amount;
    const updates = [productRepository.updateQuantity(product.id, newQty)];

    // Jika stok habis → kosongkan lokasi
    if (newQty === 0 && product.locationId) {
      updates.push(locationRepository.markEmpty(product.locationId));
    }

    await prisma.$transaction(updates);

    return { success: true, remaining: newQty };
  },
};
```

---

### 4️⃣ Server Actions

File: `src/actions/stock.actions.ts`

```ts
"use server";

import { stockService } from "@/services/stock.service";

export async function getStockListAction(warehouseId: number) {
  try {
    const data = await stockService.list(warehouseId);
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

export async function takeStockAction(productId: number, amount: number) {
  try {
    const res = await stockService.takeStock(productId, amount);
    return { success: true, data: res };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 5️⃣ Manager UI — Stock Page

File: `src/app/(dashboard)/manager/stock/page.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import { getStockListAction, takeStockAction } from "@/actions/stock.actions";

export default function StockPage() {
  const [warehouseId, setWarehouseId] = useState(1);
  const [products, setProducts] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await getStockListAction(warehouseId);
    if (res.success) setProducts(res.data);
  }

  async function handleTake(id: number) {
    const amount = Number(prompt("Enter amount to take:"));
    if (!amount || amount <= 0) return;
    const res = await takeStockAction(id, amount);
    setMessage(res.success ? "Stock updated!" : res.message);
    load();
  }

  useEffect(() => {
    load();
  }, [warehouseId]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Stock Management</h1>
      {message && <p className="text-blue-600 mb-3">{message}</p>}

      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Name</th>
            <th className="border p-2">Qty</th>
            <th className="border p-2">Expired</th>
            <th className="border p-2">Location</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const isExpired = new Date(p.expiredDate) < new Date();
            return (
              <tr key={p.id} className={isExpired ? "bg-red-100" : ""}>
                <td className="border p-2">{p.name}</td>
                <td className="border p-2">{p.quantity}</td>
                <td className="border p-2">
                  {new Date(p.expiredDate).toLocaleDateString()}
                </td>
                <td className="border p-2">{p.location?.code ?? "-"}</td>
                <td className="border p-2 text-center">
                  <button
                    onClick={() => handleTake(p.id)}
                    disabled={isExpired || p.quantity === 0}
                    className={`px-3 py-1 rounded ${
                      isExpired || p.quantity === 0
                        ? "bg-gray-300 cursor-not-allowed"
                        : "bg-orange-500 text-white"
                    }`}
                  >
                    Take Stock
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

---

### 6️⃣ Behavior Rules

| Kondisi                   | Tindakan                                       |
| ------------------------- | ---------------------------------------------- |
| Produk expired            | Tombol “Take Stock” disabled                   |
| Stok habis (quantity = 0) | Lokasi dikosongkan (`isOccupied=false`)        |
| Ambil stok                | Kurangi quantity, validasi tidak melebihi stok |
| Urutan tampil             | Berdasarkan `expiredDate` (FIFO principle)     |

---

## ✅ Acceptance Criteria

| #   | Kriteria                                            | Status |
| --- | --------------------------------------------------- | ------ |
| 1   | Manager dapat melihat stok tersimpan                | ☐      |
| 2   | Manager dapat mengambil stok dengan validasi jumlah | ☐      |
| 3   | Produk expired tidak dapat diambil                  | ☐      |
| 4   | Jika stok habis, lokasi dikosongkan                 | ☐      |
| 5   | Urutan stok berdasar expiredDate (FIFO)             | ☐      |
| 6   | Arsitektur modular (repo → service → action)        | ☐      |

---

## ⚡ Next Step

Setelah fitur ini selesai, **alur utama Warehouse Management System (WMS)** sudah lengkap:

1. **Login & Role** ✅
2. **Warehouse Management (Admin)** ✅
3. **Receiving (Manager)** ✅
4. **Auto Planning (System)** ✅
5. **Put Away (Manager)** ✅
6. **Stock Taking (Manager)** ✅

Langkah berikutnya bisa:

- Tambahkan **Viewer Dashboard (read-only stock)**
- Tambahkan **unit tests** untuk `autoPlanning.usecase.ts` dan `stock.service.ts`
- Buat **README + Seeder** agar bisa langsung dijalankan saat demo.
