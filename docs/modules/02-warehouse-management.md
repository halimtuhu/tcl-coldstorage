# 🧩 MODULE 2 — WAREHOUSE MANAGEMENT (ADMIN)

### 🎯 Goal

Admin dapat melakukan CRUD data gudang (warehouse) dan melihat daftar seluruh gudang yang tersedia.
Data ini akan digunakan oleh Manager saat proses _Receiving / Tally_.

---

## 📁 Files Involved

```
src/
├── app/
│   ├── (dashboard)/admin/warehouses/page.tsx
│   ├── (dashboard)/admin/warehouses/new/page.tsx
│   └── api/warehouse/route.ts
│
├── actions/warehouse.actions.ts
├── services/warehouse.service.ts
├── repositories/warehouse.repository.ts
└── domain/entities/warehouse.entity.ts
```

---

## 🧱 Step-by-Step Implementation

### 1️⃣ Database Schema

File: `prisma/schema.prisma`
Tambahkan setelah model `User`:

```prisma
model Warehouse {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  createdAt DateTime @default(now())
  products  Product[]
}
```

Jalankan migrasi:

```bash
npx prisma migrate dev --name add_warehouse
```

---

### 2️⃣ Domain Entity

File: `src/domain/entities/warehouse.entity.ts`

```ts
export interface Warehouse {
  id?: number;
  name: string;
  createdAt?: Date;
}
```

---

### 3️⃣ Repository

File: `src/repositories/warehouse.repository.ts`

```ts
import { prisma } from "@/lib/prisma";
import { Warehouse } from "@/domain/entities/warehouse.entity";

export const warehouseRepository = {
  findAll: (): Promise<Warehouse[]> => prisma.warehouse.findMany(),
  findById: (id: number): Promise<Warehouse | null> =>
    prisma.warehouse.findUnique({ where: { id } }),
  create: (data: Warehouse): Promise<Warehouse> =>
    prisma.warehouse.create({ data }),
  delete: (id: number) => prisma.warehouse.delete({ where: { id } }),
};
```

---

### 4️⃣ Service

File: `src/services/warehouse.service.ts`

```ts
import { warehouseRepository } from "@/repositories/warehouse.repository";
import { Warehouse } from "@/domain/entities/warehouse.entity";

export const warehouseService = {
  async list() {
    return warehouseRepository.findAll();
  },

  async create(input: Warehouse) {
    if (!input.name) throw new Error("Name is required");
    const exist = await warehouseRepository.findAll();
    if (exist.some((w) => w.name === input.name))
      throw new Error("Warehouse name already exists");

    return warehouseRepository.create({ name: input.name });
  },

  async remove(id: number) {
    return warehouseRepository.delete(id);
  },
};
```

---

### 5️⃣ Server Actions

File: `src/actions/warehouse.actions.ts`

```ts
"use server";

import { warehouseService } from "@/services/warehouse.service";

export async function getWarehousesAction() {
  try {
    const data = await warehouseService.list();
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

export async function createWarehouseAction(formData: FormData) {
  const name = formData.get("name") as string;
  try {
    const data = await warehouseService.create({ name });
    return { success: true, data };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}

export async function deleteWarehouseAction(id: number) {
  try {
    await warehouseService.remove(id);
    return { success: true };
  } catch (err: any) {
    return { success: false, message: err.message };
  }
}
```

---

### 6️⃣ API Route (optional for REST fallback)

File: `src/app/api/warehouse/route.ts`

```ts
import { NextResponse } from "next/server";
import { warehouseService } from "@/services/warehouse.service";

export async function GET() {
  const data = await warehouseService.list();
  return NextResponse.json(data);
}
```

---

### 7️⃣ Admin UI — List Page

File: `src/app/(dashboard)/admin/warehouses/page.tsx`

```tsx
"use client";

import { useEffect, useState } from "react";
import {
  getWarehousesAction,
  deleteWarehouseAction,
} from "@/actions/warehouse.actions";
import Link from "next/link";

export default function WarehouseListPage() {
  const [data, setData] = useState<any[]>([]);

  async function load() {
    const res = await getWarehousesAction();
    if (res.success) setData(res.data);
  }

  async function handleDelete(id: number) {
    await deleteWarehouseAction(id);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Warehouses</h1>
      <Link href="/admin/warehouses/new" className="text-blue-600 underline">
        + Add Warehouse
      </Link>
      <table className="mt-4 border-collapse border w-full">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">ID</th>
            <th className="border p-2">Name</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((w: any) => (
            <tr key={w.id}>
              <td className="border p-2">{w.id}</td>
              <td className="border p-2">{w.name}</td>
              <td className="border p-2">
                <button
                  onClick={() => handleDelete(w.id)}
                  className="text-red-600"
                >
                  Delete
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

### 8️⃣ Admin UI — Add Page

File: `src/app/(dashboard)/admin/warehouses/new/page.tsx`

```tsx
"use client";

import { createWarehouseAction } from "@/actions/warehouse.actions";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddWarehousePage() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function handleSubmit(e: any) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const res = await createWarehouseAction(formData);
    if (!res.success) return setMessage(res.message);
    router.push("/admin/warehouses");
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold mb-4">Add Warehouse</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="name"
          placeholder="Warehouse name"
          className="border p-2 w-full"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Save
        </button>
      </form>
      {message && <p className="text-red-600 mt-2">{message}</p>}
    </div>
  );
}
```

---

## ✅ Acceptance Criteria

| #   | Kriteria                                         | Status |
| --- | ------------------------------------------------ | ------ |
| 1   | Admin dapat melihat daftar warehouse             | ☐      |
| 2   | Admin dapat menambah warehouse baru              | ☐      |
| 3   | Nama warehouse harus unik                        | ☐      |
| 4   | Admin dapat menghapus warehouse                  | ☐      |
| 5   | Struktur modular (repository → service → action) | ☐      |
