# 🧩 MODULE 3 — PRODUCT RECEIVING (MANAGER)

### 🎯 Goal

Manager Gudang dapat melakukan **Receiving / Tally**, yaitu mencatat produk baru yang datang ke gudang tanpa menentukan lokasi terlebih dahulu.
Sistem hanya mencatat informasi produk dan mengatur status awalnya.

---

## 📁 Files Involved

```
src/
├── app/
│   ├── (dashboard)/manager/receiving/page.tsx
│   └── api/product/route.ts
│
├── actions/product.actions.ts
├── services/product.service.ts
├── repositories/product.repository.ts
├── domain/entities/product.entity.ts
├── usecases/autoPlanning.usecase.ts (next module)
└── prisma/schema.prisma
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Database Schema

Tambahkan ke `prisma/schema.prisma`:

```prisma
model Product {
  id           Int       @id @default(autoincrement())
  warehouseId  Int
  name         String
  quantity     Int
  location     String?
  expiredDate  DateTime
  createdAt    DateTime  @default(now())
  warehouse    Warehouse @relation(fields: [warehouseId], references: [id])
}
```

Lalu migrasi:

```bash
npx prisma migrate dev --name add_product
```

---

### 2️⃣ Domain Entity

File: `src/domain/entities/product.entity.ts`

```ts
export interface Product {
  id?: number;
  warehouseId: number;
  name: string;
  quantity: number;
  location?: string | null;
  expiredDate: Date;
  createdAt?: Date;
}
```

---

### 3️⃣ Repository

File: `src/repositories/product.repository.ts`

```ts
import { prisma } from "@/lib/prisma";
import { Product } from "@/domain/entities/product.entity";

export const productRepository = {
  findAllByWarehouse: (warehouseId: number) =>
    prisma.product.findMany({
      where: { warehouseId },
      orderBy: { createdAt: "desc" },
    }),

  create: (data: Product) => prisma.product.create({ data }),
};
```

---

### 4️⃣ Service

File: `src/services/product.service.ts`

```ts
import { productRepository } from "@/repositories/product.repository";
import { Product } from "@/domain/entities/product.entity";

export const productService = {
  async create(input: Product) {
    if (!input.name) throw new Error("Product name is required");
    if (!input.quantity || input.quantity <= 0)
      throw new Error("Quantity must be > 0");
    if (!input.expiredDate) throw new Error("Expired date is required");

    const data = await productRepository.create({
      warehouseId: input.warehouseId,
      name: input.name,
      quantity: input.quantity,
      location: null, // belum dialokasikan
      expiredDate: input.expiredDate,
    });

    return data;
  },

  async list(warehouseId: number) {
    return productRepository.findAllByWarehouse(warehouseId);
  },
};
```

---

### 5️⃣ Server Actions

File: `src/actions/product.actions.ts`

```ts
"use server";

import { productService } from "@/services/product.service";

export async function addProductAction(formData: FormData) {
  const warehouseId = Number(formData.get("warehouseId"));
  const name = formData.get("name") as string;
  const quantity = Number(formData.get("quantity"));
  const expiredDate = new Date(formData.get("expiredDate") as string);

  try {
    const data = await productService.create({
      warehouseId,
      name,
      quantity,
      expiredDate,
    });
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

export async function getProductListAction(warehouseId: number) {
  try {
    const data = await productService.list(warehouseId);
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 6️⃣ Manager UI — Receiving Page

File: `src/app/(dashboard)/manager/receiving/page.tsx`

```tsx
"use client";

import { useState, useEffect } from "react";
import {
  addProductAction,
  getProductListAction,
} from "@/actions/product.actions";

export default function ReceivingPage() {
  const [warehouseId, setWarehouseId] = useState(1);
  const [products, setProducts] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  async function loadProducts() {
    const res = await getProductListAction(warehouseId);
    if (res.success) setProducts(res.data);
  }

  async function handleSubmit(e: any) {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.set("warehouseId", warehouseId.toString());

    const res = await addProductAction(formData);
    if (!res.success) setMessage(res.message);
    else {
      setMessage("Product added successfully!");
      e.target.reset();
      loadProducts();
    }
  }

  useEffect(() => {
    loadProducts();
  }, [warehouseId]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Receiving (Tally)</h1>

      <form onSubmit={handleSubmit} className="space-y-3 mb-6">
        <div>
          <label>Product Name</label>
          <input name="name" className="border p-2 w-full" />
        </div>
        <div>
          <label>Quantity</label>
          <input name="quantity" type="number" className="border p-2 w-full" />
        </div>
        <div>
          <label>Expired Date</label>
          <input name="expiredDate" type="date" className="border p-2 w-full" />
        </div>
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Add Product
        </button>
        {message && <p className="text-blue-600">{message}</p>}
      </form>

      <table className="border-collapse border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Name</th>
            <th className="border p-2">Qty</th>
            <th className="border p-2">Expired</th>
            <th className="border p-2">Location</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td className="border p-2">{p.name}</td>
              <td className="border p-2">{p.quantity}</td>
              <td className="border p-2">
                {new Date(p.expiredDate).toLocaleDateString()}
              </td>
              <td className="border p-2">{p.location ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

---

## ✅ Acceptance Criteria

| #   | Kriteria                                                    | Status |
| --- | ----------------------------------------------------------- | ------ |
| 1   | Manager dapat menambahkan produk baru ke warehouse          | ☐      |
| 2   | Lokasi produk masih kosong (belum auto-planned)             | ☐      |
| 3   | Validasi quantity > 0 & expiredDate wajib diisi             | ☐      |
| 4   | Data produk tampil di tabel Receiving                       | ☐      |
| 5   | Struktur modular & reusable (repository → service → action) | ☐      |
