# 🧩 MODULE 5 — PUT AWAY (MANAGER)

### 🎯 Goal

Manager Gudang bisa:

- Melihat daftar produk yang **sudah punya lokasi** tapi **belum dikonfirmasi disimpan**.
- Menekan tombol **“Put Away”** untuk menandai bahwa produk sudah ditempatkan.
- Otomatis menandai lokasi sebagai **terisi**.

---

## 📁 Files Involved

```
src/
├── app/
│   └── (dashboard)/manager/put-away/page.tsx
│
├── actions/putaway.actions.ts
├── services/putaway.service.ts
├── repositories/product.repository.ts  (update)
├── repositories/location.repository.ts (update)
└── prisma/schema.prisma
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Database Adjustments

Tambahkan kolom status pada `Product` di `schema.prisma`:

```prisma
model Product {
  id           Int       @id @default(autoincrement())
  warehouseId  Int
  name         String
  quantity     Int
  locationId   Int?
  expiredDate  DateTime
  status       ProductStatus @default(RECEIVED)
  createdAt    DateTime  @default(now())
  warehouse    Warehouse @relation(fields: [warehouseId], references: [id])
  location     Location? @relation(fields: [locationId], references: [id])
}

enum ProductStatus {
  RECEIVED   // baru diterima
  PLANNED    // sudah dapat lokasi dari auto-planning
  STORED     // sudah ditempatkan
}
```

Migrasi:

```bash
npx prisma migrate dev --name add_product_status
```

---

### 2️⃣ Repository Update

File: `src/repositories/product.repository.ts`

```ts
import { prisma } from "@/lib/prisma";

export const productRepository = {
  findPlannedProducts: (warehouseId: number) =>
    prisma.product.findMany({
      where: { warehouseId, status: "PLANNED", locationId: { not: null } },
      include: { location: true },
      orderBy: { createdAt: "desc" },
    }),

  markStored: (productId: number) =>
    prisma.product.update({
      where: { id: productId },
      data: { status: "STORED" },
    }),
};
```

---

### 3️⃣ Service

File: `src/services/putaway.service.ts`

```ts
import { productRepository } from "@/repositories/product.repository";
import { locationRepository } from "@/repositories/location.repository";
import { prisma } from "@/lib/prisma";

export const putawayService = {
  async list(warehouseId: number) {
    return productRepository.findPlannedProducts(warehouseId);
  },

  async confirm(productId: number) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) throw new Error("Product not found");
    if (!product.locationId) throw new Error("No location assigned");

    await prisma.$transaction([
      productRepository.markStored(productId),
      locationRepository.markOccupied(product.locationId, product.id),
    ]);

    return { success: true };
  },
};
```

---

### 4️⃣ Server Actions

File: `src/actions/putaway.actions.ts`

```ts
"use server";

import { putawayService } from "@/services/putaway.service";

export async function getPlannedProductsAction(warehouseId: number) {
  try {
    const data = await putawayService.list(warehouseId);
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

export async function confirmPutawayAction(productId: number) {
  try {
    const res = await putawayService.confirm(productId);
    return { success: true, data: res };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 5️⃣ Manager UI — Put Away Page

File: `src/app/(dashboard)/manager/put-away/page.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import {
  getPlannedProductsAction,
  confirmPutawayAction,
} from "@/actions/putaway.actions";

export default function PutAwayPage() {
  const [warehouseId, setWarehouseId] = useState(1);
  const [products, setProducts] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await getPlannedProductsAction(warehouseId);
    if (res.success) setProducts(res.data);
  }

  async function handleConfirm(id: number) {
    const res = await confirmPutawayAction(id);
    if (res.success) {
      setMessage("Put Away success!");
      load();
    } else setMessage(res.message);
  }

  useEffect(() => {
    load();
  }, [warehouseId]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Put Away Confirmation</h1>
      {message && <p className="text-blue-600 mb-3">{message}</p>}

      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Name</th>
            <th className="border p-2">Qty</th>
            <th className="border p-2">Location</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td className="border p-2">{p.name}</td>
              <td className="border p-2">{p.quantity}</td>
              <td className="border p-2">{p.location?.code}</td>
              <td className="border p-2 text-center">
                <button
                  onClick={() => handleConfirm(p.id)}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Put Away
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

---

### 6️⃣ Status Transition Flow

| Step               | Status Before | Action                 | Status After         |
| ------------------ | ------------- | ---------------------- | -------------------- |
| Receiving          | `RECEIVED`    | Auto Planning (run)    | `PLANNED`            |
| Put Away           | `PLANNED`     | Confirm Put Away       | `STORED`             |
| (Later) Ambil Stok | `STORED`      | Stock 0 → release slot | `RECEIVED` / deleted |

---

## ✅ Acceptance Criteria

| #   | Kriteria                                             | Status |
| --- | ---------------------------------------------------- | ------ |
| 1   | Manager dapat melihat produk dengan lokasi (planned) | ☐      |
| 2   | Manager dapat mengonfirmasi “Put Away”               | ☐      |
| 3   | Setelah konfirmasi, status produk menjadi `STORED`   | ☐      |
| 4   | Lokasi berubah menjadi `isOccupied = true`           | ☐      |
| 5   | Arsitektur modular (repo → service → action)         | ☐      |
